import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { busEstimate, trainEstimate } from '../lib/fares.js';
import { TRANSPORT_HUBS } from '../lib/transportHubs.js';
import { mockInternet, startApi, tripInput } from './helpers.js';

const KEY = 'test-price-key';
const SERP = 'serpapi.com';
const RAIL = 'ir.railcore.tech';
const RAIL_KEY = 'test-train-key';
let api;
before(async () => { api = await startApi({ env: { SERPAPI_KEY: KEY, RAILCORE_KEY: RAIL_KEY }, limits: { priceLimit: 40 } }); });
after(() => api.stop());

const newTrip = async (user, overrides) => (await user.post('/trips', tripInput(overrides))).body.trip;
const leg = (from, to, departs, arrives, number) => ({
  departure_airport: { id: from, name: from, time: departs },
  arrival_airport: { id: to, name: to, time: arrives },
  airline: 'IndiGo',
  flight_number: number,
});
const direct = {
  flights: [leg('BOM', 'GOI', '2027-01-10 06:10', '2027-01-10 07:30', '6E 123')],
  total_duration: 80, price: 9000, booking_token: 'direct',
};
const viaDelhi = {
  flights: [
    leg('BOM', 'DEL', '2027-01-10 20:00', '2027-01-10 22:10', '6E 1'),
    leg('DEL', 'GOX', '2027-01-10 23:30', '2027-01-11 02:00', '6E 2'),
  ],
  total_duration: 360, price: 7500, booking_token: 'via',
};

test('links open the exact route and date on the booking sites', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { startDate: '2027-01-09', endDate: '2027-01-12', travelers: 3 });
  const { body } = await user.get(`/trips/${trip.id}/booking`);
  const [going, back] = body.journeys;
  assert.equal(body.prices, true);

  const bus = new URL(going.bus.url);
  assert.equal(bus.origin + bus.pathname, 'https://www.redbus.in/bus-tickets/mumbai-to-goa');
  assert.deepEqual(Object.fromEntries(bus.searchParams), {
    fromCityId: '462', fromCityName: 'Mumbai', toCityId: '210', toCityName: 'Goa', onward: '09-Jan-2027', doj: '09-Jan-2027',
  });
  assert.equal(going.train.url, 'https://www.confirmtkt.com/rbooking/trains/from/MMCT/to/MAO/09-01-2027');
  assert.equal(back.train.url, 'https://www.confirmtkt.com/rbooking/trains/from/MAO/to/MMCT/12-01-2027');
  assert.match(new URL(back.flight.url).searchParams.get('q'), /from GOI to BOM on 2027-01-12 for 3 adults/);
  const stay = Object.fromEntries(new URL(body.stay.url).searchParams);
  assert.deepEqual([stay.ss, stay.checkin, stay.checkout, stay.group_adults], ['Goa, India', '2027-01-09', '2027-01-12', '3']);
});

test('a city without a stop nearby gets the nearest one, or none', async () => {
  const user = await api.signedIn();
  const links = async (overrides) => {
    const trip = await newTrip(user, overrides);
    return (await user.get(`/trips/${trip.id}/booking`)).body;
  };
  const [going] = (await links({ destinationId: 'manali' })).journeys;
  assert.equal(going.train, null); // The nearest station is far away.
  assert.equal(going.bus.to.name, 'Manali');
  assert.equal(going.flight.to.name, 'Kullu');
  assert.ok(going.flight.to.km > 30);

  const [near] = (await links({ destinationId: 'alibaug' })).journeys;
  assert.equal(near.flight, null); // Both cities use the airport of Mumbai.

  const abroad = await links({ destinationId: 'bali', startDate: '2027-01-10', endDate: '2027-01-10' });
  assert.deepEqual([abroad.journeys[0].bus, abroad.journeys[0].train], [null, null]);
  assert.equal(abroad.stay.checkOut, '2027-01-11'); // A hotel needs one night.
});

test('flights are cheapest first and asked only once', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { startDate: '2027-01-10' });
  const calls = mockInternet({
    [SERP]: () => ({ best_flights: [direct], other_flights: [viaDelhi, { ...direct, price: undefined }] }),
  });
  const path = `/trips/${trip.id}/flights?way=going`;
  const { status, body } = await user.get(path);
  await user.get(path);
  assert.equal(status, 200);
  assert.deepEqual(body.flights.map(({ token }) => token), ['via', 'direct']);
  assert.deepEqual(body.flights[0].via, ['DEL']);
  assert.equal(body.flights[0].arrives, '2027-01-11 02:00');
  assert.equal(body.people, 2);

  assert.equal(calls.length, 1);
  const sent = Object.fromEntries(calls[0].url.searchParams);
  assert.deepEqual(
    [sent.departure_id, sent.arrival_id, sent.outbound_date, sent.type, sent.adults, sent.currency],
    ['BOM', 'GOI,GOX', '2027-01-10', '2', '2', 'INR']
  );
  assert.ok(!JSON.stringify(sent).includes(user.email));
  assert.equal((await user.get(`/trips/${trip.id}/flights?way=sideways`)).status, 400);
});

test('a flight can be booked at each seller, and only forms to Google are passed on', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { startDate: '2027-01-10' });
  const offer = (name, price, request) => ({ together: { book_with: name, price, booking_request: request } });
  const google = { url: 'https://www.google.com/travel/clk/f', post_data: 'u=abc-_123' };
  mockInternet({
    [SERP]: () => ({
      booking_options: [
        offer('IndiGo', 9200, google),
        offer('Cheap Site', 9000, google),
        offer('Bad Site', 10, { url: 'https://evil.example/', post_data: 'u=1' }),
        offer('Phone only', 8000, undefined),
      ],
    }),
  });
  const { body } = await user.get(`/trips/${trip.id}/flights/sellers?way=going&token=direct`);
  assert.deepEqual(body.sellers.map(({ name }) => name), ['Cheap Site', 'IndiGo']);
  assert.deepEqual(body.sellers[1].form, { url: google.url, fields: { u: 'abc-_123' } });
});

test('hotels show the price with taxes and the sites that sell them', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const hotel = {
    name: 'Sea View', property_token: 'sea', extracted_hotel_class: 3, overall_rating: 4.2, reviews: 812,
    images: [{ thumbnail: 'http://plain.example/a.jpg' }],
    rate_per_night: { extracted_lowest: 2000, extracted_after_taxes_fees: 2240 },
    total_rate: { extracted_lowest: 4000, extracted_after_taxes_fees: 4480 },
  };
  let reply = { properties: [hotel, { name: 'Full', property_token: 'full' }] };
  mockInternet({ [SERP]: () => reply });
  const { body } = await user.get(`/trips/${trip.id}/hotels`);
  assert.equal(body.hotels.length, 1);
  assert.deepEqual([body.hotels[0].perNight, body.hotels[0].total, body.hotels[0].image], [2240, 4480, null]);

  const price = (source, amount, link) => ({ source, link, rate_per_night: { extracted_lowest: amount } });
  reply = { featured_prices: [price('Agoda', 2300, 'https://agoda.example/x')], prices: [price('Booking.com', 2250, 'https://booking.example/x'), price('Bad', 1, 'javascript:alert(1)')] };
  const sellers = (await user.get(`/trips/${trip.id}/hotels/sellers?token=sea`)).body.sellers;
  assert.deepEqual(sellers.map(({ name }) => name), ['Booking.com', 'Agoda']);
});

test('failures are plain messages that never hold the key', async () => {
  const user = await api.signedIn();
  const cases = [
    [401, { error: `Invalid API key ${KEY}` }, 503, /key on this server is not accepted/],
    [429, { error: 'Your account has run out of searches.' }, 503, /used up/],
    [500, { error: 'x' }, 502, /did not load/],
    [200, { error: "Google Flights hasn't returned any results for this query." }, 200, null],
  ];
  for (const [i, [status, reply, expected, message]] of cases.entries()) {
    const trip = await newTrip(user, { startDate: `2027-01-0${i + 1}` }); // Another day, so not from the cache.
    mockInternet({ [SERP]: () => Response.json(reply, { status }) });
    const res = await user.get(`/trips/${trip.id}/flights?way=going`);
    assert.equal(res.status, expected);
    if (message) assert.match(res.body.message, message);
    else assert.deepEqual(res.body.flights, []);
    assert.ok(!JSON.stringify(res.body).includes(KEY));
  }
});

test('bus and train estimates hold the fares seen on the booking sites', async () => {
  // km in a straight line, then the usual Sleeper and AC 3-tier fares on ConfirmTkt in December 2026.
  for (const [km, sleeper, ac3] of [[208, 230, 543], [440, 335, 845], [412, 430, 1150], [679, 445, 1170], [1760, 890, 2235]]) {
    const [sl, threeTier] = trainEstimate(km);
    assert.ok(sl.low <= sleeper && sleeper <= sl.high, `Sleeper ${km} km`);
    assert.ok(threeTier.low <= ac3 && ac3 <= threeTier.high, `AC 3-tier ${km} km`);
  }
  assert.deepEqual(busEstimate(208), { low: 350, high: 1350 });
  assert.deepEqual(busEstimate(1), { low: 50, high: 100 });

  const user = await api.signedIn();
  const trip = await newTrip(user);
  const { body } = await user.get(`/trips/${trip.id}/booking`);
  const [going, back] = body.journeys;
  assert.equal(body.trains, true);
  assert.deepEqual(going.bus.estimate, back.bus.estimate);
  assert.deepEqual(going.train.estimate.map(({ name }) => name), ['Sleeper', 'AC 3-tier', 'AC 2-tier']);
  assert.equal(going.flight.estimate, undefined);
});

test('trains come with the fare in every class and a link to their own stations', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { startDate: '2027-01-15', endDate: '2027-01-17' });
  const train = (number, departs, minutes, fares) => ({
    train_number: number, train_name: `T ${number}`, extended_train_name: `Train ${number}`,
    from_station_code: 'CSMT', from_station_name: 'Mumbai CSMT', to_station_code: 'MAO', to_station_name: 'Madgaon',
    departure_time: departs, duration_minutes: minutes, availability_summary: fares,
  });
  const fare = (class_code, amount) => ({ class_code, fare: amount });
  const calls = mockInternet({
    [RAIL]: () => ({ success: true, data: { trains: [
      train('2', '23:05', 720, [fare('3A', 1150), fare('SL', 430), fare('ZZ', 5), fare('2A', null)]),
      train('1', '05:10', 500, [fare('CC', 1020)]),
      train('3', '06:00', 500, []),
    ] } }),
  });
  const { status, body } = await user.get(`/trips/${trip.id}/trains?way=going`);
  await user.get(`/trips/${trip.id}/trains?way=going`);
  assert.equal(status, 200);
  assert.deepEqual(body.trains.map(({ number }) => number), ['1', '2']);
  assert.deepEqual(body.trains[1].fares, [{ name: 'Sleeper', price: 430 }, { name: 'AC 3-tier', price: 1150 }]);
  assert.equal(body.trains[1].arrives, '2027-01-16 11:05');
  assert.equal(body.trains[1].url, 'https://www.confirmtkt.com/rbooking/trains/from/CSMT/to/MAO/15-01-2027');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers['X-RailCore-Key'], RAIL_KEY);
  assert.deepEqual([calls[0].url.searchParams.get('from'), calls[0].url.searchParams.get('to')], ['MMCT', 'MAO']);
});

test('train failures are plain messages, and a day without trains is an empty list', async () => {
  const user = await api.signedIn();
  const cases = [
    [401, 'INVALID_API_KEY', 503, /key on this server is not accepted/],
    [402, 'CREDITS_EXHAUSTED', 503, /used up/],
    [429, 'RATE_LIMITED', 503, /Try again later/],
    [503, 'UPSTREAM_TIMEOUT', 502, /did not load/],
    [404, 'NO_TRAINS_FOUND', 200, null],
  ];
  for (const [i, [status, code, expected, message]] of cases.entries()) {
    const trip = await newTrip(user, { startDate: `2027-01-2${i}`, endDate: '2027-01-28' });
    mockInternet({ [RAIL]: () => Response.json({ success: false, error: { code } }, { status }) });
    const res = await user.get(`/trips/${trip.id}/trains?way=going`);
    assert.equal(res.status, expected);
    if (message) assert.match(res.body.message, message);
    else assert.deepEqual(res.body.trains, []);
  }
});

test('nobody can see the bookings of another person or use up all price checks', async () => {
  const [owner, other] = [await api.signedIn(), await api.signedIn()];
  const trip = await newTrip(owner);
  for (const path of ['booking', 'trains?way=going', 'flights?way=going', 'hotels', 'hotels/sellers?token=x']) {
    assert.equal((await other.get(`/trips/${trip.id}/${path}`)).status, 404);
  }
  mockInternet({ [SERP]: () => ({ properties: [] }) });
  let status;
  for (let i = 0; i < 41; i++) ({ status } = await owner.get(`/trips/${trip.id}/hotels`));
  assert.equal(status, 429);
});

test('every town in the table is complete and in the right part of the world', () => {
  const names = new Set();
  for (const { name, latitude, longitude, bus, train, air } of TRANSPORT_HUBS) {
    assert.ok(bus || train || air, name);
    assert.ok(!names.has(name), `${name} twice`);
    names.add(name);
    if (bus) assert.match(bus[0], /^\d+$/);
    if (train) assert.match(train[0], /^[A-Z]{1,5}$/);
    if (air) assert.match(air, /^[A-Z]{3}(,[A-Z]{3})*$/);
    if (bus || train) assert.ok(latitude > 6 && latitude < 36 && longitude > 68 && longitude < 98, name);
  }
});
