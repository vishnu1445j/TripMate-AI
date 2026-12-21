import { shiftDays } from '../lib/dates.js';
import { AppError, badRequest } from '../lib/errors.js';
import { distanceKm } from '../lib/geo.js';
import { TRANSPORT_HUBS } from '../lib/transportHubs.js';

// Farther than this from the city, a stop is not worth showing.
const REACH_KM = { bus: 50, train: 100, air: 250 };
const MAX_FLIGHT_PEOPLE = 9; // The most Google Flights searches for.
const MAX_ROOM_PEOPLE = 6;
const MAX_RESULTS = 12;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const withQuery = (url, values) => `${url}?${new URLSearchParams(values)}`;
const https = (url) => (/^https:\/\//.test(url ?? '') ? url : null);

function nearest(place, mode) {
  if (!place) return null;
  let best = null;
  for (const hub of TRANSPORT_HUBS) {
    if (!hub[mode]) continue;
    const km = distanceKm(place, hub);
    if (km <= REACH_KM[mode] && (!best || km < best.km)) best = { hub, km };
  }
  return best && { ...best, code: best.hub[mode] };
}

/** Both ends of a journey by bus, train or air. null when there is no stop near one of them, or it is the same one. */
function ends(from, to, mode) {
  const [a, b] = [nearest(from, mode), nearest(to, mode)];
  return a && b && a.hub !== b.hub ? [a, b] : null;
}

function link(pair, name, url) {
  if (!pair) return null;
  const stop = (end) => ({ name: name(end), km: Math.round(end.km) });
  return { from: stop(pair[0]), to: stop(pair[1]), url: url(pair[0].code, pair[1].code) };
}

function busUrl([fromId, fromName], [toId, toName], date) {
  const [year, month, day] = date.split('-');
  const doj = `${day}-${MONTHS[month - 1]}-${year}`;
  const slug = (name) => name.toLowerCase().replace(/\(.*/, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
  return withQuery(`https://www.redbus.in/bus-tickets/${slug(fromName)}-to-${slug(toName)}`, {
    fromCityId: fromId,
    fromCityName: fromName,
    toCityId: toId,
    toCityName: toName,
    onward: doj,
    doj,
  });
}

const trainUrl = ([from], [to], date) =>
  `https://www.confirmtkt.com/rbooking/trains/from/${from}/to/${to}/${date.split('-').reverse().join('-')}`;

const firstCode = (codes) => codes.split(',')[0];
const flightUrl = (from, to, date, people) =>
  withQuery('https://www.google.com/travel/flights', {
    hl: 'en',
    gl: 'IN',
    curr: 'INR',
    q: `One way flights from ${firstCode(from)} to ${firstCode(to)} on ${date} for ${people} adults`,
  });

const flightPeople = ({ travelers }) => Math.min(travelers, MAX_FLIGHT_PEOPLE);

/** The way there and the way back. */
function journeys(trip) {
  const { origin, destination, originPlace, destinationPlace, startDate, endDate } = trip;
  return {
    going: { way: 'going', from: origin, to: destination, places: [originPlace, destinationPlace], date: startDate },
    back: { way: 'back', from: destination, to: origin, places: [destinationPlace, originPlace], date: endDate },
  };
}

// Hotels need at least one night.
const nights = ({ startDate, endDate }) => ({
  checkIn: startDate,
  checkOut: endDate > startDate ? endDate : shiftDays(startDate, 1),
});

const placeName = ({ destination, destinationPlace }) =>
  [destination, destinationPlace?.region].filter(Boolean).join(', ');

/** Links that open the exact route and date, so nobody has to search again on the booking site. */
export function getBookingLinks(trip) {
  const { checkIn, checkOut } = nights(trip);
  return {
    journeys: Object.values(journeys(trip)).map(({ places: [from, to], ...journey }) => ({
      ...journey,
      bus: link(ends(from, to, 'bus'), ({ hub }) => hub.name, (a, b) => busUrl(a, b, journey.date)),
      train: link(ends(from, to, 'train'), ({ code }) => code[1], (a, b) => trainUrl(a, b, journey.date)),
      flight: link(ends(from, to, 'air'), ({ hub }) => hub.name, (a, b) =>
        flightUrl(a, b, journey.date, flightPeople(trip))
      ),
    })),
    stay: {
      checkIn,
      checkOut,
      url: withQuery('https://www.booking.com/searchresults.html', {
        ss: placeName(trip),
        checkin: checkIn,
        checkout: checkOut,
        group_adults: trip.travelers,
        no_rooms: 1,
      }),
    },
  };
}

function flightParams(trip, way) {
  const { places, date } = journeys(trip)[way];
  const pair = ends(...places, 'air');
  if (!pair) throw badRequest('There is no airport near enough for this journey.');
  return {
    departure_id: pair[0].code,
    arrival_id: pair[1].code,
    outbound_date: date,
    type: 2, // One way
    adults: flightPeople(trip),
  };
}

const unique = (values) => [...new Set(values.filter(Boolean))];

function toFlight({ flights, price, total_duration: minutes, booking_token: token }) {
  const [first, last] = [flights[0], flights.at(-1)];
  return {
    token,
    price,
    minutes,
    airlines: unique(flights.map((leg) => leg.airline)),
    numbers: flights.map((leg) => leg.flight_number),
    // "2026-12-26 22:20", local time at each airport.
    departs: first.departure_airport.time,
    arrives: last.arrival_airport.time,
    from: first.departure_airport.id,
    to: last.arrival_airport.id,
    via: flights.slice(1).map((leg) => leg.departure_airport.id),
  };
}

const cheapestFirst = (items) => items.sort((a, b) => a.price - b.price);

export async function getFlights(prices, trip, way) {
  const { data, checkedAt } = await prices.search('google_flights', flightParams(trip, way));
  const found = [...(data?.best_flights ?? []), ...(data?.other_flights ?? [])].filter(
    (item) => item.price > 0 && item.booking_token && item.flights?.length > 0
  );
  return { flights: cheapestFirst(found.map(toFlight)).slice(0, MAX_RESULTS), people: flightPeople(trip), checkedAt };
}

/** Google sends people to the airline with a form. Only a form that goes to Google is passed on. */
function toForm({ url, post_data: fields } = {}) {
  if (!url?.startsWith('https://www.google.com/') || !fields) return null;
  return { url, fields: Object.fromEntries(new URLSearchParams(fields)) };
}

/** Where this one flight can be booked, with the price there. */
export async function getFlightSellers(prices, trip, way, token) {
  const { data } = await prices.search('google_flights', { ...flightParams(trip, way), booking_token: token });
  const sellers = (data?.booking_options ?? [])
    .map(({ together: offer }) => ({
      name: offer?.book_with,
      price: offer?.price,
      detail: offer?.option_title ?? null,
      form: toForm(offer?.booking_request),
    }))
    .filter(({ name, price, form }) => name && price > 0 && form);
  return cheapestFirst(sellers);
}

const hotelParams = (trip) => {
  const { checkIn, checkOut } = nights(trip);
  return {
    q: `Hotels in ${placeName(trip)}`,
    check_in_date: checkIn,
    check_out_date: checkOut,
    adults: Math.min(trip.travelers, MAX_ROOM_PEOPLE),
  };
};

// With taxes when Google knows them.
const rate = (value) => value?.extracted_after_taxes_fees ?? value?.extracted_lowest ?? 0;

export async function getHotels(prices, trip) {
  const { data, checkedAt } = await prices.search('google_hotels', hotelParams(trip));
  const hotels = (data?.properties ?? [])
    .filter((item) => item.property_token && rate(item.rate_per_night) > 0)
    .slice(0, MAX_RESULTS)
    .map((item) => ({
      token: item.property_token,
      name: item.name,
      stars: item.extracted_hotel_class ?? null,
      rating: item.overall_rating ?? null,
      reviews: item.reviews ?? null,
      image: https(item.images?.[0]?.thumbnail),
      perNight: rate(item.rate_per_night),
      total: rate(item.total_rate) || null,
    }));
  return { hotels, people: hotelParams(trip).adults, checkedAt };
}

/** The sites that have a room in this hotel on these dates. */
export async function getHotelSellers(prices, trip, token) {
  const { data } = await prices.search('google_hotels', { ...hotelParams(trip), property_token: token });
  if (!data) throw new AppError(404, 'This hotel has no rooms left on these dates.');
  const sellers = [...(data.featured_prices ?? []), ...(data.prices ?? [])].map((offer) => ({
    name: offer.source,
    price: rate(offer.rate_per_night),
    url: https(offer.link),
  }));
  const bySite = new Map(sellers.filter(({ name, price, url }) => name && price > 0 && url).map((s) => [s.name, s]));
  // Some hotels only have their own website.
  if (bySite.size === 0 && https(data.link)) return [{ name: 'Hotel website', price: null, url: data.link }];
  return cheapestFirst([...bySite.values()]);
}
