import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { routes } from '@/app/router';
import { addDays, today } from '@/lib/dates';
import { mockApi, openApp } from '@/test/utils';
import type { Journey } from './data';
import { clock, daysLater, duration } from './times';

const [start, end] = [addDays(today(), 70), addDays(today(), 72)];
const none = { transportation: 0, accommodation: 0, food: 0, activities: 0, shopping: 0, misc: 0 };
const place = (id: string) => ({ id, name: id, region: 'India', latitude: 1, longitude: 1, timezone: 'Asia/Kolkata' });
const trip = {
  id: 't', origin: 'Surat', destination: 'Nainital', originPlace: place('a'), destinationPlace: place('b'),
  startDate: start, endDate: end, durationDays: 3, travelers: 2, budget: 20000, travelStyle: 'Standard', interests: [],
  status: 'upcoming', estimates: none, estimatedTotal: 0, spent: 0, spentByCategory: none, remaining: 20000,
};
const journey = (way: Journey['way'], date: string): Journey => ({
  way, date, from: way === 'going' ? 'Surat' : 'Nainital', to: way === 'going' ? 'Nainital' : 'Surat',
  bus: null,
  train: {
    from: { name: 'Surat', km: 1 }, to: { name: 'Kathgodam', km: 19 }, url: `https://train.example/${way}`,
    estimate: [{ name: 'Sleeper', low: 190, high: 340 }],
  },
  flight: { from: { name: 'Surat', km: 9 }, to: { name: 'Delhi', km: 240 }, url: `https://flight.example/${way}` },
});
const flight = {
  token: 'f1', price: 9000, minutes: 95, airlines: ['IndiGo'], numbers: ['6E 12'],
  departs: `${start} 23:05`, arrives: `${addDays(start, 1)} 00:40`, from: 'STV', to: 'DEL', via: [],
};

type Options = { prices?: boolean; trains?: boolean; going?: Partial<Journey> };

function open({ prices = false, trains = false, going }: Options, replies: Parameters<typeof mockApi>[0] = {}, changes = {}) {
  const calls = mockApi({
    'GET /auth/me': [200, { user: { id: '1', name: 'Asha' } }],
    'GET /trips': [200, { trips: [{ ...trip, ...changes }] }],
    'GET /expenses': [200, { expenses: [] }],
    'GET /trips/t/booking': [200, {
      journeys: [{ ...journey('going', start), ...going }, journey('back', end)],
      stay: { checkIn: start, checkOut: end, url: 'https://stay.example/' },
      prices,
      trains,
    }],
    ...replies,
  });
  openApp(routes, '/trips/t/book');
  return calls;
}
const href = (name: RegExp) => screen.getByRole<HTMLAnchorElement>('link', { name }).href;

test('without prices every way opens the right search', async () => {
  open({});
  await screen.findByText(/Kathgodam is about 19 km from Nainital/);
  screen.getByText('No buses on redBus between Surat and Nainital.');
  screen.getByText(/booked from 60 days before/);
  expect(href(/See trains/)).toBe('https://train.example/going');
  expect(href(/See flights/)).toBe('https://flight.example/going');
  expect(href(/See rooms/)).toBe('https://stay.example/');
  await userEvent.click(screen.getByRole('radio', { name: /Coming back/ }));
  expect(href(/See trains/)).toBe('https://train.example/back');
});

test('flight prices are checked only when asked, and a seller opens that flight', async () => {
  const calls = open({ prices: true }, {
    'GET /trips/t/flights?way=going': [200, { flights: [flight], people: 2, checkedAt: new Date().toISOString() }],
    'GET /trips/t/flights/sellers?way=going&token=f1': [200, {
      sellers: [{ name: 'IndiGo', price: 9100, detail: null, form: { url: 'https://www.google.com/x', fields: { u: 'abc' } } }],
    }],
  });
  const show = await screen.findByRole('button', { name: 'Show flights and prices' });
  expect(calls.some(({ key }) => key.includes('flights'))).toBe(false);
  await userEvent.click(show);
  await screen.findByText('₹9,000');
  screen.getByText(/for 2 people together/);
  screen.getByText('1 h 35 min, Direct');
  screen.getByText(/1 day later/);
  await userEvent.click(screen.getByRole('button', { name: 'Book IndiGo at 11:05 pm' }));
  const seller = await within(await screen.findByRole('dialog')).findByRole('button', { name: /IndiGo.*₹9,100/ });
  const form = seller.closest('form')!;
  expect([form.method, form.action, form.target]).toEqual(['post', 'https://www.google.com/x', '_blank']);
  expect(new FormData(form).get('u')).toBe('abc');
});

test('buses and trains show what they usually cost, marked as an estimate', async () => {
  const bus = { from: { name: 'Surat', km: 1 }, to: { name: 'Nainital', km: 1 }, url: 'https://bus.example/', estimate: { low: 700, high: 2700 } };
  open({ trains: true, going: { bus } });
  await screen.findByText('₹700 to ₹2,700');
  screen.getByText('₹190 to ₹340');
  screen.getByText(/Estimates come from the distance/);
  // This trip is more than 60 days away, so there are no trains to list yet.
  expect(screen.queryByRole('button', { name: 'Show trains and fares' })).toBeNull();
});

test('trains are listed with the fare in every class', async () => {
  const day = addDays(today(), 10);
  const train = (n: number) => ({
    number: `1000${n}`, name: `Express ${n}`, from: 'Surat', to: 'Kathgodam', departs: `${day} 22:00`,
    arrives: `${addDays(day, 1)} 06:30`, minutes: 510, url: `https://train.example/${n}`,
    fares: [{ name: 'Sleeper', price: 300 + n }, { name: 'AC 3-tier', price: 800 + n }],
  });
  open(
    { trains: true, going: { date: day } },
    { 'GET /trips/t/trains?way=going': [200, { trains: [1, 2, 3, 4, 5, 6, 7].map(train), checkedAt: new Date().toISOString() }] },
    { startDate: day },
  );
  await userEvent.click(await screen.findByRole('button', { name: 'Show trains and fares' }));
  await screen.findByText('₹801');
  expect(screen.queryByText('₹190 to ₹340')).toBeNull();
  expect(href(/Book Express 2/)).toBe('https://train.example/2');
  expect(screen.queryByText('₹807')).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Show all 7 trains' }));
  screen.getByText('₹807');
});

test('when hotel prices fail the reason is shown and can be tried again', async () => {
  let works = false;
  const hotel = { token: 'h', name: 'Lake Inn', stars: 3, rating: 4.1, reviews: 1200, image: null, perNight: 2100, total: 4200 };
  open({ prices: true }, {
    'GET /trips/t/hotels': () => works ? [200, { hotels: [hotel], people: 2, checkedAt: new Date().toISOString() }] : [503, { message: 'Used up.' }],
    'GET /trips/t/hotels/sellers?token=h': [200, { sellers: [] }],
  });
  await userEvent.click(await screen.findByRole('button', { name: 'Show hotels and prices' }));
  await screen.findByText('Used up.');
  works = true;
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText('₹2,100');
  await userEvent.click(screen.getByRole('button', { name: 'Book Lake Inn' }));
  await screen.findByText(/No site gives a direct link/);
  expect(href(/See hotels on Booking.com/)).toBe('https://stay.example/');
});

test('old trips ask to choose the cities', async () => {
  open({}, {}, { originPlace: null });
  await screen.findByRole('heading', { name: 'Choose your cities again' });
  expect(href(/Check the cities/)).toMatch(/\/trips\/t\/edit$/);
});

test('times', () => {
  expect([clock('2027-01-01 00:05'), clock('2027-01-01 12:30'), clock('2027-01-01 23:59')]).toEqual(['12:05 am', '12:30 pm', '11:59 pm']);
  expect(daysLater('2026-12-31 23:00', '2027-01-01 01:00')).toBe(1);
  expect([duration(45), duration(60), duration(570)]).toEqual(['45 min', '1 h', '9 h 30 min']);
});
