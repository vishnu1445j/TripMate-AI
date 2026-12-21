import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { routes } from '@/app/router';
import type { Expense } from '@/features/expenses/data';
import { addDays, today } from '@/lib/dates';
import { mockApi, openApp } from '@/test/utils';
import type { Place } from '@/features/places/data';
import type { Trip } from './data';
import type { Weather } from './weather';

const place = (id: string, name: string, region = 'Gujarat, India'): Place => ({
  id, name, region, latitude: 1, longitude: 2, timezone: 'Asia/Kolkata',
});
const surat = place('surat', 'Surat');
const diu = place('diu', 'Diu');
const none = { transportation: 0, accommodation: 0, food: 0, activities: 0, shopping: 0, misc: 0 };
const makeTrip = (changes: Partial<Trip>): Trip => ({
  id: 'goa',
  origin: 'Surat',
  destination: 'Goa',
  originPlace: surat,
  destinationPlace: place('goa', 'Goa', 'India'),
  startDate: today(),
  endDate: addDays(today(), 2),
  travelers: 2,
  budget: 20000,
  travelStyle: 'Standard',
  interests: [],
  status: 'upcoming',
  estimates: none,
  estimatedTotal: 0,
  spent: 0,
  spentByCategory: none,
  remaining: 20000,
  durationDays: 3,
  ...changes,
});
const goa = makeTrip({});
const kutch = makeTrip({ id: 'kutch', destination: 'Kutch', startDate: '2025-01-05', endDate: '2025-01-07' });
const dinner: Expense = {
  id: 'dinner',
  tripId: 'kutch',
  description: 'Dabeli and tea',
  category: 'food',
  amount: 120.5,
  date: '2025-01-05',
  paymentMethod: 'cash',
};
const taxi: Expense = { ...dinner, id: 'taxi', tripId: null, description: 'Taxi', category: 'transportation', amount: 300 };

const signedIn = {
  'GET /auth/me': [200, { user: { id: '1', name: 'Asha', homeCity: 'Surat', travelStyle: 'Premium' } }],
} as const;
const server = (trips: Trip[], expenses: Expense[]) => ({
  'GET /auth/me': [...signedIn['GET /auth/me']] as [number, unknown],
  'GET /trips': [200, { trips }] as [number, unknown],
  'GET /expenses': [200, { expenses }] as [number, unknown],
  'GET /ai': [200, { enabled: false }] as [number, unknown],
  'GET /places?q=Surat': [200, { places: [surat] }] as [number, unknown],
  'GET /places?q=surat': [200, { places: [surat] }] as [number, unknown],
  'GET /places?q=Diu': [200, { places: [diu, place('diu-up', 'Diu', 'Uttar Pradesh, India')] }] as [number, unknown],
  'GET /places?q=Xyzabad': [200, { places: [] }] as [number, unknown],
});
const click = async (role: string, name: string | RegExp) => userEvent.click(await screen.findByRole(role, { name }));

test('a new trip is checked step by step and then opened', async () => {
  const created = makeTrip({ id: 'diu', destination: 'Diu' });
  let trips: Trip[] = [];
  const calls = mockApi({
    ...server([], []),
    'GET /trips': () => [200, { trips }],
    'POST /trips': () => {
      trips = [created];
      return [201, { trip: created }];
    },
  });
  const { router } = openApp(routes, '/trips/new');

  const to = await screen.findByLabelText('To');
  expect(screen.getByLabelText<HTMLInputElement>('From').value).toBe('Surat'); // home city from the profile
  await screen.findByText('Gujarat, India'); // and found in the list by itself
  await userEvent.type(to, 'Xyzabad');
  await screen.findByText('No place called “Xyzabad” found. Check the spelling.');
  await userEvent.clear(to);
  await userEvent.type(to, 'surat');
  await userEvent.click(await screen.findByRole('option', { name: /Surat/ }));
  const firstDay = screen.getByLabelText<HTMLInputElement>('First day');
  const lastDay = screen.getByLabelText<HTMLInputElement>('Last day');
  expect([firstDay.min, lastDay.min]).toEqual([today(), today()]);
  // Phones and keyboards can still enter a day that the calendar does not offer.
  await userEvent.type(firstDay, addDays(today(), -1));
  await click('button', 'Next');
  await screen.findByText('The first day cannot be before today.');
  await userEvent.clear(lastDay);
  await userEvent.clear(firstDay);
  await userEvent.type(firstDay, today());
  expect(lastDay.value).toBe(addDays(today(), 2));
  await click('button', 'Next');
  await screen.findByText('Choose a place different from your starting city.');

  await userEvent.clear(to);
  await userEvent.type(to, 'Diu');
  await screen.findByRole('option', { name: /Uttar Pradesh/ });
  await userEvent.type(to, '{ArrowDown}{ArrowUp}{Enter}');
  expect(screen.queryByRole('listbox')).toBeNull();
  await click('button', 'Next');
  await screen.findByText('Step 2 of 3');
  expect(screen.queryByText(/Choose a/)).toBeNull();
  await userEvent.type(screen.getByLabelText('Total budget (₹)'), '15,000');
  await click('button', 'Next');
  await userEvent.click(await screen.findByLabelText('Beaches'));
  await click('button', 'Create trip');

  await screen.findByRole('heading', { name: 'Diu' });
  expect(router.state.location.pathname).toBe('/trips/diu');
  expect(calls.find((call) => call.key === 'POST /trips')?.body).toEqual({
    originId: 'surat',
    destinationId: 'diu',
    startDate: today(),
    endDate: addDays(today(), 2),
    travelers: 1,
    budget: 15000,
    travelStyle: 'Premium',
    interests: ['Beaches'],
  });
});

test('an expense added on a trip page belongs to that trip, and the totals reload', async () => {
  let trips = [goa, kutch];
  const calls = mockApi({
    ...server([], []),
    'GET /trips': () => [200, { trips }],
    'POST /expenses': () => {
      trips = [goa, { ...kutch, spent: 1250.5, remaining: 18749.5 }];
      return [201, {}];
    },
  });
  const { router } = openApp(routes, '/trips/kutch/expenses');
  await userEvent.click((await screen.findAllByRole('link', { name: 'Add expense' })).at(-1)!);
  const dialog = within(await screen.findByRole('dialog', { name: 'Add expense' }));

  await userEvent.click(dialog.getByRole('button', { name: 'Add expense' }));
  await dialog.findByText('Enter how much you paid.');
  dialog.getByText('Choose a category.');
  expect(calls.some((call) => call.key === 'POST /expenses')).toBe(false);

  await userEvent.type(dialog.getByLabelText('Amount (₹)'), '1,250.50');
  await userEvent.type(dialog.getByLabelText('What was it for?'), 'Tent in Dhordo');
  await userEvent.click(dialog.getByLabelText('Stay'));
  await userEvent.click(dialog.getByRole('button', { name: 'Add expense' }));

  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(router.state.location.search).toBe('');
  expect(calls.find((call) => call.key === 'POST /expenses')?.body).toEqual({
    amount: 1250.5,
    description: 'Tent in Dhordo',
    category: 'accommodation',
    date: today(),
    tripId: 'kutch',
    paymentMethod: 'upi',
  });
  await screen.findByText('₹1,250.50');
});

test('a failed save keeps the form and what was typed', async () => {
  mockApi({ ...server([goa], [dinner]), 'PATCH /expenses/dinner': [500, { message: 'Please try again.' }] });
  openApp(routes, '/expenses?expense=dinner');
  const dialog = within(await screen.findByRole('dialog', { name: 'Edit expense' }));
  const amount = await dialog.findByLabelText<HTMLInputElement>('Amount (₹)');
  expect(amount.value).toBe('120.5');
  expect(document.activeElement).toBe(amount);
  await userEvent.clear(amount);
  await userEvent.type(amount, '200');
  await userEvent.click(dialog.getByRole('button', { name: 'Save changes' }));
  await dialog.findByText('Please try again.');
  expect(amount.value).toBe('200');
});

test('an expense is deleted only after a second yes', async () => {
  let expenses = [dinner];
  const calls = mockApi({
    ...server([kutch], []),
    'GET /expenses': () => [200, { expenses }],
    'DELETE /expenses/dinner': () => {
      expenses = [];
      return [204];
    },
  });
  openApp(routes, '/expenses');
  await click('link', /Dabeli and tea/);
  await click('button', 'Delete');
  // Esc closes the question, not the form under it.
  fireEvent(await screen.findByRole('dialog', { name: 'Delete this expense?' }), new Event('cancel'));
  expect(screen.queryByRole('dialog', { name: 'Delete this expense?' })).toBeNull();
  screen.getByRole('dialog', { name: 'Edit expense' });
  await click('button', 'Delete');
  const confirm = within(await screen.findByRole('dialog', { name: 'Delete this expense?' }));
  expect(calls.some((call) => call.key.startsWith('DELETE'))).toBe(false);
  await userEvent.click(confirm.getByRole('button', { name: 'Delete' }));
  await screen.findByRole('heading', { name: 'No expenses yet' });
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
});

test('filters narrow the list and its total', async () => {
  mockApi(server([kutch], [taxi, dinner]));
  const { router } = openApp(routes, '/expenses');
  await screen.findByText('₹420.50', { selector: 'span' });
  await userEvent.type(screen.getByLabelText('Search'), 'dabeli');
  expect(screen.queryByText('Taxi')).toBeNull();
  await screen.findByText('₹120.50', { selector: 'p > span' });
  expect(router.state.location.search).toBe('?search=dabeli');
  await userEvent.selectOptions(screen.getByLabelText('Trip'), 'Not part of a trip');
  await screen.findByText('Nothing matches these filters.');
  await click('button', 'Show all expenses');
  await screen.findByText('Taxi');
  expect(screen.getByLabelText<HTMLInputElement>('Search').value).toBe('');
});

test('the budget plan can be filled in, changed and saved', async () => {
  const calls = mockApi({ ...server([goa], []), 'PATCH /trips/goa': [200, { trip: goa }] });
  openApp(routes, '/trips/goa/budget');
  await click('button', 'Fill in a simple split');
  await screen.findByText('Your whole budget is planned.');
  await userEvent.clear(screen.getByLabelText('Stay (₹)'));
  await screen.findByText('₹7,000 of your budget is not planned yet.');
  await click('button', 'Save plan');
  await screen.findByRole('button', { name: 'Plan saved' });
  expect(calls.find((call) => call.key === 'PATCH /trips/goa')?.body).toEqual({
    estimates: { transportation: 5000, accommodation: 0, food: 4000, activities: 2000, shopping: 1000, misc: 1000 },
  });
});

test('no trips, a missing trip and a server problem each say what to do', async () => {
  mockApi(server([], []));
  const { router } = openApp(routes, '/trips');
  await screen.findByRole('heading', { name: 'Plan your first trip' });
  await router.navigate('/trips/deleted');
  await screen.findByRole('heading', { name: 'Trip not found' });
});

test('a server problem while loading offers a retry', async () => {
  let broken = true;
  mockApi({ ...server([], []), 'GET /trips': () => (broken ? [400, { message: 'Not now.' }] : [200, { trips: [goa] }]) });
  openApp(routes, '/trips');
  await screen.findByText('Not now.');
  broken = false;
  await click('button', 'Try again');
  await screen.findByRole('heading', { name: 'My trips' });
});

const weatherDay = { date: today(), code: 61, max: 27.6, min: 15.2, rain: 80 };
test('weather says whether it is a forecast or an earlier year', async () => {
  let weather: Weather = { kind: 'forecast', days: [weatherDay], complete: true };
  const old = makeTrip({ id: 'old', destinationPlace: null });
  mockApi({ ...server([goa, old], []), 'GET /trips/goa/weather': () => [200, { weather }] });
  const { client, router } = openApp(routes, '/trips/goa');
  await screen.findByText('80% rain');
  screen.getByText('28°');
  expect(screen.queryByText(/too early for a forecast/)).toBeNull();

  weather = { kind: 'pastYear', days: [{ ...weatherDay, date: '2025-02-10', rain: 0 }], complete: true };
  await client.resetQueries({ queryKey: ['weather'] });
  await screen.findByText(/too early for a forecast.*in 2025/);
  expect(screen.queryByText(/mm rain/)).toBeNull();
  await router.navigate('/trips/old');
  await screen.findByRole('link', { name: 'Choose Goa again' });
});

test('a trip that has already begun can still be edited, but not moved to another past day', async () => {
  const begun = makeTrip({ startDate: addDays(today(), -1), endDate: today() });
  const calls = mockApi({ ...server([begun], []), [`PATCH /trips/${begun.id}`]: [200, { trip: begun }] });
  const { router } = openApp(routes, `/trips/${begun.id}/edit`);
  const firstDay = await screen.findByLabelText('First day');
  await userEvent.clear(firstDay);
  await userEvent.type(firstDay, addDays(today(), -2));
  await click('button', 'Save changes');
  await screen.findByText('The first day cannot be before today.');
  await userEvent.clear(firstDay);
  await userEvent.type(firstDay, begun.startDate);
  await click('button', 'Save changes');
  await waitFor(() => expect(router.state.location.pathname).toBe(`/trips/${begun.id}`));
  expect(calls.find((call) => call.key.startsWith('PATCH'))?.body).toMatchObject({ startDate: begun.startDate });
});
