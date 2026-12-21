import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { shiftDays, shiftYears } from '../lib/dates.js';
import Trip from '../models/Trip.js';
import { mockInternet, startApi, tripInput } from './helpers.js';

const SEARCH = 'geocoding-api.open-meteo.com';
const row = (id, name, admin1, changes) => ({
  id, name, admin1, country: 'India', country_code: 'IN', feature_code: 'PPL', latitude: 1, longitude: 2, ...changes,
});

let api;
let user;
before(async () => { api = await startApi(); user = await api.signedIn(); });
after(() => api.stop());

const names = async (q) => {
  const res = await user.get(`/places?q=${encodeURIComponent(q)}`);
  assert.equal(res.status, 200);
  return res.body.places.map((place) => [place.name, place.region].filter(Boolean).join(', '));
};

test('search puts the well-known place first and leaves out airports and repeats', async () => {
  mockInternet({
    [SEARCH]: (url) => ({
      results: url.searchParams.has('countryCode')
        ? [
            row(1, 'Udaipur', 'Tripura', { population: 32758 }),
            row(2, 'Udaipur', 'Rājasthān', { population: 451100 }),
            row(3, 'Udaipur', 'Rajasthan', { population: 30264 }),
            row(4, 'Udaipur', 'Rajasthan', { feature_code: 'AIRP' }),
          ]
        : [row(5, 'Udaipur', 'Dhaka Division', { country: 'Bangladesh', country_code: 'BD' })],
    }),
  });
  assert.deepEqual(await names('udaipur'), [
    'Udaipur, Rajasthan, India',
    'Udaipur, Tripura, India',
    'Udaipur, Dhaka Division, Bangladesh',
  ]);
  assert.deepEqual(await names('Udaipur, Tripura'), ['Udaipur, Tripura, India']);
});

test('old names and regions are found even when the search service is down', async () => {
  mockInternet();
  assert.deepEqual(await names('Bombay'), ['Mumbai, Maharashtra, India']);
  assert.equal((await names('goa'))[0], 'Goa, India');
  const res = await user.get('/places?q=Surat');
  assert.equal(res.status, 503);
  assert.match(res.body.message, /City search is not working/);
});

test('a made-up city finds nothing and cannot be used in a trip', async () => {
  mockInternet({ [SEARCH]: (url) => (url.pathname.endsWith('/get') ? new Response('{}', { status: 404 }) : {}) });
  assert.deepEqual(await names('Xyzabad'), []);
  const res = await user.post('/trips', tripInput({ destinationId: '999999' }));
  assert.equal(res.status, 400);
  assert.equal(res.body.errors.destination, 'Choose a city from the list.');
});

test('searching needs a login and at least two letters', async () => {
  assert.equal((await api.client().get('/places?q=goa')).status, 401);
  assert.equal((await user.get('/places?q=g')).status, 400);
});

const TODAY = '2026-12-21';
function mockWeather() {
  const daily = (first, count, rain) => {
    const time = Array.from({ length: count }, (_, i) => shiftDays(first, i));
    const fill = (value) => time.map(() => value);
    return { daily: { time, weather_code: fill(1), temperature_2m_max: fill(30), temperature_2m_min: fill(20), [rain]: fill(5) } };
  };
  return mockInternet({
    'api.open-meteo.com': () => daily(TODAY, 16, 'precipitation_probability_max'),
    'archive-api.open-meteo.com': (url) => daily(url.searchParams.get('start_date'), 3, 'precipitation_sum'),
  });
}
async function weatherFor(startDate, endDate) {
  const { trip } = (await user.post('/trips', tripInput())).body;
  await Trip.updateOne({ _id: trip.id }, { startDate, endDate }); // Also trips that began in the past.
  return (await user.get(`/trips/${trip.id}/weather`)).body.weather;
}

test('a trip soon gets the forecast for its own days', async () => {
  mockWeather();
  const weather = await weatherFor('2026-12-19', '2026-12-22');
  assert.equal(weather.kind, 'forecast');
  assert.deepEqual(weather.days.map((day) => day.date), ['2026-12-21', '2026-12-22']);
  assert.deepEqual(weather.days[0], { date: '2026-12-21', code: 1, max: 30, min: 20, rain: 5 });
  assert.equal(weather.complete, true);
  assert.equal((await weatherFor('2027-01-04', '2027-01-08')).complete, false);
});

test('a trip far away gets the last measured year, and a finished trip nothing', async () => {
  const calls = mockWeather();
  const weather = await weatherFor('2027-12-20', '2027-12-22');
  assert.equal(weather.kind, 'pastYear');
  assert.equal(calls.at(-1).url.searchParams.get('start_date'), '2025-12-20');
  assert.equal(await weatherFor('2026-11-01', '2026-11-03'), null);
});

test('29 February exists only in leap years', () => {
  assert.equal(shiftYears('2028-02-29', -1), '2027-03-01');
  assert.equal(shiftYears('2028-02-29', -4), '2024-02-29');
});
