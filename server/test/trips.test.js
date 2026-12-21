import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import Trip from '../models/Trip.js';
import { expenseInput, startApi, tripInput } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(() => api.stop());

const newTrip = async (user, overrides) => (await user.post('/trips', tripInput(overrides))).body.trip;

test('a new trip comes back with id, day count and zero spending', async () => {
  const user = await api.signedIn();
  const res = await user.post('/trips', tripInput({ originId: 'bengaluru', estimates: { food: 3000, misc: 500.5 } }));
  assert.equal(res.status, 201);
  const { trip } = res.body;
  assert.ok(trip.id);
  assert.ok(!('_id' in trip) && !('user' in trip));
  assert.equal(trip.origin, 'Bengaluru');
  assert.equal(trip.destinationPlace.region, 'India');
  assert.equal(trip.durationDays, 3);
  assert.equal(trip.estimatedTotal, 3500.5);
  assert.equal(trip.spent, 0);
  assert.deepEqual((await user.get(`/trips/${trip.id}`)).body.trip, trip);
});

test('bad trips are refused with the field name', async () => {
  const user = await api.signedIn();
  const bad = [
    [{ budget: -500 }, 'budget'],
    [{ budget: '20000' }, 'budget'],
    [{ startDate: '2027-02-01', endDate: '2027-01-01' }, 'endDate'],
    [{ startDate: '2027-02-30' }, 'startDate'],
    [{ endDate: '2027-06-10' }, 'endDate'],
    [{ startDate: '2026-12-19' }, 'startDate'],
    [{ destinationId: 'mumbai' }, 'destination'],
    [{ destinationId: undefined }, 'destinationId'],
    [{ destinationId: 'Xyzabad' }, 'destinationId'],
    [{ destinationId: 'xyzabad' }, 'destination'],
    [{ travelers: 0 }, 'travelers'],
    [{ image: 'javascript:alert(1)' }, 'image'],
  ];
  for (const [overrides, field] of bad) {
    const res = await user.post('/trips', tripInput(overrides));
    assert.equal(res.status, 400, JSON.stringify(overrides));
    assert.ok(res.body.errors[field], `expected an error for ${field}`);
  }
  assert.equal((await user.get('/trips')).body.trips.length, 0);
});

test('update keeps the fields that were not sent', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { travelStyle: 'Premium', interests: ['Food'], estimates: { food: 3000, misc: 100 } });
  const res = await user.patch(`/trips/${trip.id}`, { budget: 30000, estimates: { food: 4000 } });
  assert.equal(res.status, 200);
  assert.equal(res.body.trip.budget, 30000);
  assert.equal(res.body.trip.travelStyle, 'Premium');
  assert.deepEqual(res.body.trip.interests, ['Food']);
  assert.equal(res.body.trip.estimates.food, 4000);
  assert.equal(res.body.trip.estimates.misc, 100);
});

test('update checks new values against the saved ones', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  assert.equal((await user.patch(`/trips/${trip.id}`, { endDate: '2027-01-01' })).status, 400);
  assert.equal((await user.patch(`/trips/${trip.id}`, { originId: 'goa' })).status, 400);
  assert.equal((await user.get(`/trips/${trip.id}`)).body.trip.endDate, '2027-01-12');
});

test('a trip that has begun can be changed, but not moved further back', async () => {
  const user = await api.signedIn();
  const { id } = await newTrip(user);
  await Trip.updateOne({ _id: id }, { startDate: '2026-12-15', endDate: '2026-12-22' });
  const change = async (body) => (await user.patch(`/trips/${id}`, body)).status;
  assert.equal(await change({ startDate: '2026-12-15', endDate: '2026-12-23', budget: 100 }), 200);
  assert.equal(await change({ startDate: '2026-12-14' }), 400);
  assert.equal(await change({ startDate: '2026-12-21' }), 200);
});

test('a trip cannot be moved to another account', async () => {
  const [user, victim] = [await api.signedIn(), await api.signedIn()];
  const trip = await newTrip(user);
  await user.patch(`/trips/${trip.id}`, { user: victim.user.id, spent: 1 });
  assert.equal((await victim.get('/trips')).body.trips.length, 0);
  assert.equal((await user.get('/trips')).body.trips.length, 1);
});

test('someone else’s trip looks like it does not exist', async () => {
  const [owner, other] = [await api.signedIn(), await api.signedIn()];
  const trip = await newTrip(owner);
  const path = `/trips/${trip.id}`;
  const results = await Promise.all([
    other.get(path),
    other.patch(path, { budget: 1 }),
    other.delete(path),
    other.get(`${path}/weather`),
    other.get(`${path}/itinerary`),
    other.put(`${path}/itinerary`, { days: [] }),
    other.post(`${path}/itinerary`, {}),
    other.get(`${path}/messages`),
    other.post(`${path}/messages`, { text: 'Hi' }),
    other.delete(`${path}/messages`),
  ]);
  for (const res of results) assert.equal(res.status, 404);
  assert.equal((await owner.get(path)).body.trip.budget, 20000);
});

test('a malformed id gives 400, not a server error', async () => {
  const user = await api.signedIn();
  for (const path of ['/trips/undefined', '/trips/notanid']) assert.equal((await user.get(path)).status, 400);
});

test('deleting a trip deletes its expenses and no others', async () => {
  const user = await api.signedIn();
  const [first, second] = [await newTrip(user), await newTrip(user)];
  for (const trip of [first, first, second]) await user.post('/expenses', expenseInput({ tripId: trip.id }));
  assert.equal((await user.delete(`/trips/${first.id}`)).status, 204);
  const { expenses } = (await user.get('/expenses')).body;
  assert.deepEqual(expenses.map((expense) => expense.tripId), [second.id]);
});

test('a trip saved before the city list can still be edited', async () => {
  const user = await api.signedIn();
  const old = await Trip.create({ ...tripInput(), origin: 'Surat', destination: 'Diu', user: user.user.id });
  const res = await user.patch(`/trips/${old.id}`, { budget: 100 });
  assert.equal(res.status, 200);
  assert.equal(res.body.trip.destination, 'Diu');
  assert.equal(res.body.trip.destinationPlace, null);
  assert.equal((await user.get(`/trips/${old.id}/weather`)).body.weather, null);
  assert.equal((await user.patch(`/trips/${old.id}`, { destinationId: 'goa' })).body.trip.destination, 'Goa');
});

test('a day plan written by hand is saved in order and stays out of the trip list', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const path = `/trips/${trip.id}/itinerary`;
  assert.equal((await user.get(path)).body.itinerary, null);
  const dinner = { time: 'evening', place: 'Fontainhas', note: '' };
  const beach = { time: 'morning', place: 'Palolem Beach', note: 'Go early.' };
  const res = await user.put(path, { days: [{ title: 'South Goa', stops: [dinner, beach] }] });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.itinerary.days, [{ title: 'South Goa', stops: [beach, dinner] }]);
  assert.deepEqual((await user.get(path)).body, res.body);
  assert.ok(!('itinerary' in (await user.get('/trips')).body.trips[0]));
  assert.equal((await user.put(path, { days: [{ stops: [{ ...beach, place: ' ' }] }] })).status, 400);
});
