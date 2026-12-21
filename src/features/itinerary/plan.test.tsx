import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { routes } from '@/app/router';
import { mockApi, openApp } from '@/test/utils';
import { fillDays, placeStop, type Day, type Itinerary, type Stop } from './data';

const none = { transportation: 0, accommodation: 0, food: 0, activities: 0, shopping: 0, misc: 0 };
const trip = {
  id: 'goa', origin: 'Surat', destination: 'Goa', originPlace: null, destinationPlace: null,
  startDate: '2027-02-10', endDate: '2027-02-11', durationDays: 2, travelers: 2, budget: 20000,
  travelStyle: 'Standard', interests: [], status: 'upcoming', estimates: none, estimatedTotal: 0,
  spent: 0, spentByCategory: none, remaining: 20000,
};
const beach: Stop = { time: 'morning', place: 'Palolem Beach', note: 'Go early.' };
const dinner: Stop = { time: 'evening', place: 'Fontainhas', note: '' };
const plan = (days: Day[], changes?: Partial<Itinerary>): Itinerary => ({ destination: 'Goa', byAI: false, days, tips: [], ...changes });

type Replies = Parameters<typeof mockApi>[0];
const start = (page: string, ai: boolean, replies: Replies) => {
  const calls = mockApi({
    'GET /auth/me': [200, { user: { id: '1', name: 'Asha' } }],
    'GET /trips': [200, { trips: [trip] }],
    'GET /expenses': [200, { expenses: [] }],
    'GET /ai': [200, { enabled: ai }],
    ...replies,
  });
  openApp(routes, `/trips/goa/${page}`);
  return calls;
};
const click = async (name: string | RegExp) => userEvent.click(await screen.findByRole('button', { name }));

test('without an AI key a plan can still be written by hand', async () => {
  const calls = start('plan', false, {
    'GET /trips/goa/itinerary': [200, { itinerary: null }],
    'PUT /trips/goa/itinerary': [200, { itinerary: plan([{ title: '', stops: [] }, { title: '', stops: [beach] }]) }],
  });
  await screen.findByText(/AI is not set up/);
  expect(screen.queryByRole('button', { name: 'Plan with AI' })).toBeNull();
  await click(/Add a stop on Day 2, Thu.* 11 Feb/);
  const dialog = within(await screen.findByRole('dialog', { name: 'Add a stop' }));
  await userEvent.click(dialog.getByRole('button', { name: 'Add stop' }));
  await dialog.findByText('Enter a place or something to do.');
  await userEvent.type(dialog.getByLabelText('Place or activity'), 'Palolem Beach');
  await userEvent.type(dialog.getByLabelText('Note (optional)'), 'Go early.');
  await userEvent.click(dialog.getByRole('button', { name: 'Add stop' }));
  await screen.findByRole('button', { name: 'Edit Palolem Beach' });
  expect(calls.find((call) => call.key.startsWith('PUT'))?.body).toEqual({
    days: [{ title: '', stops: [] }, { title: '', stops: [beach] }],
  });
});

test('the AI plan is shown, and a failed one keeps the old plan and the wish', async () => {
  let works = false;
  const calls = start('plan', true, {
    'GET /trips/goa/itinerary': [200, { itinerary: plan([{ title: '', stops: [dinner] }], { destination: 'Diu' }) }],
    'POST /trips/goa/itinerary': () =>
      works
        ? [200, { itinerary: plan([{ title: 'South Goa', stops: [beach] }], { byAI: true, tips: ['Carry water.'] }) }]
        : [502, { message: 'The AI could not answer this time.' }],
  });
  await screen.findByText(/made for Diu. Your trip now goes to Goa/);
  await click('Make a new plan');
  const dialog = within(await screen.findByRole('dialog'));
  dialog.getByText(/replaces the one you have now/);
  await userEvent.type(dialog.getByLabelText(/Anything special/), 'With parents');
  await userEvent.click(dialog.getByRole('button', { name: 'Write the plan' }));
  await dialog.findByText('The AI could not answer this time.');
  screen.getByText('Fontainhas');
  works = true;
  await userEvent.click(dialog.getByRole('button', { name: 'Write the plan' }));
  await screen.findByText('Palolem Beach');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  screen.getByText('Carry water.');
  screen.getByText(/Written by AI, which can be wrong/);
  expect(calls.at(-1)?.body).toEqual({ wish: 'With parents' });
});

test('the assistant gives back the question when there is no answer', async () => {
  let works = false;
  start('assistant', true, {
    'GET /trips/goa/messages': [200, { messages: [] }],
    'POST /trips/goa/messages': () =>
      works
        ? [201, { messages: [{ id: '1', role: 'user', text: 'Pack shu karu?' }, { id: '2', role: 'assistant', text: 'Halka kapda.' }] }]
        : [503, { message: 'The AI has reached its limit for now.' }],
  });
  const field = await screen.findByLabelText<HTMLTextAreaElement>('Your question');
  await userEvent.type(field, 'Pack shu karu?{Enter}');
  await screen.findByText('The AI has reached its limit for now.');
  expect(field.value).toBe('Pack shu karu?');
  works = true;
  await click('Send');
  await screen.findByText('Halka kapda.');
  expect(field.value).toBe('');
  expect(screen.queryByText('The AI has reached its limit for now.')).toBeNull();
});

test('without a key the assistant says so and shows no chat', async () => {
  start('assistant', false, { 'GET /trips/goa/messages': [200, { messages: [] }] });
  await screen.findByRole('heading', { name: 'The assistant is not set up yet' });
  expect(screen.queryByLabelText('Your question')).toBeNull();
});

test('stops keep their place when edited and move to another day', () => {
  const days = [{ title: 'A', stops: [beach, dinner] }, { title: 'B', stops: [] }];
  const changed = { ...beach, note: 'New' };
  expect(placeStop(days, { day: 0, index: 0 }, changed, 0)[0]!.stops).toEqual([changed, dinner]);
  expect(placeStop(days, { day: 0, index: 0 }, changed, 1).map((day) => day.stops)).toEqual([[dinner], [changed]]);
  expect(placeStop(days, { day: 0 }, changed, 0)[0]!.stops).toEqual([beach, dinner, changed]);
  expect(fillDays(days, 1)).toEqual(days); // A shorter trip hides days, it does not delete them.
  expect(fillDays(days, 3)).toHaveLength(3);
});
