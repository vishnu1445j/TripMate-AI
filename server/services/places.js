import { createCache } from '../lib/cache.js';
import { badRequest } from '../lib/errors.js';
import { openMeteo } from '../lib/openMeteo.js';
import { POPULAR_PLACES } from '../lib/popularPlaces.js';

const DAY_MS = 86_400_000;
const LIMIT = 6;
// Most trips here are inside India, so a small Indian town goes above a mid-size town elsewhere.
const INDIA_WEIGHT = 20;
const DOWN = 'City search is not working right now. Please try again in a minute.';

const searches = createCache({ maxAgeMs: DAY_MS });
const places = createCache({ maxAgeMs: DAY_MS, maxItems: 5000 });

const withoutAccents = (text) => text.normalize('NFD').replace(/\p{M}/gu, '');
const plain = (text) => withoutAccents(text).toLowerCase().replace(/\s+/g, ' ').trim();

// Towns and islands. Leaves out airports, mountains and districts, which share names with towns.
const isDestination = ({ feature_code: code = '' }) => /^(PPL|ISL)/.test(code);

const toPlace = (row) => ({
  id: String(row.id),
  name: withoutAccents(row.name),
  region: withoutAccents([row.admin1, row.country].filter((part) => part && part !== row.name).join(', ')),
  latitude: row.latitude,
  longitude: row.longitude,
  timezone: row.timezone ?? 'auto',
});

const popular = (name) =>
  POPULAR_PLACES.filter((entry) =>
    [entry.place.name, ...entry.otherNames].some((known) => plain(known).startsWith(name))
  ).map((entry) => entry.place);

async function searchOnline(name) {
  const search = (params) => openMeteo('geocoding-api', 'search', { name, language: 'en', ...params }, DOWN);
  const [india, world] = await Promise.all([search({ count: 10, countryCode: 'IN' }), search({ count: 6 })]);
  const weight = (row) => (row.population ?? 0) * (row.country_code === 'IN' ? INDIA_WEIGHT : 1);
  return [...(india?.results ?? []), ...(world?.results ?? [])]
    .filter(isDestination)
    .sort((a, b) => weight(b) - weight(a))
    .map(toPlace);
}

/** Finds real places by name. "Udaipur, Rajasthan" looks for Udaipur and prefers the one in Rajasthan. */
export async function searchPlaces(query) {
  const [name, ...rest] = plain(query).split(',').map((part) => part.trim());
  const region = rest.join(', ');
  const key = `${name}|${region}`;
  const known = searches.get(key);
  if (known) return known;

  const matches = popular(name);
  let online = [];
  try {
    online = await searchOnline(name);
  } catch (error) {
    if (matches.length === 0) throw error;
    return matches.slice(0, LIMIT); // Not cached, so the full list comes back as soon as the search does.
  }

  const unique = new Map();
  for (const place of [...matches, ...online]) {
    const label = plain(`${place.name}, ${place.region}`);
    if (!unique.has(label)) unique.set(label, place);
  }
  const all = [...unique.values()];
  const inRegion = region ? all.filter((place) => plain(place.region).includes(region)) : [];
  const found = (inRegion.length > 0 ? inRegion : all).slice(0, LIMIT);
  for (const place of found) places.set(place.id, place);
  return searches.set(key, found);
}

/** The place behind an id from searchPlaces. This is what keeps made-up cities out of trips. */
export async function findPlace(id, field) {
  const known = POPULAR_PLACES.find((entry) => entry.place.id === id)?.place ?? places.get(id);
  if (known) return known;
  const row = /^\d+$/.test(id) ? await openMeteo('geocoding-api', 'get', { id }, DOWN) : null;
  if (!row?.id) {
    const message = 'Choose a city from the list.';
    throw badRequest(message, { [field]: message });
  }
  return places.set(id, toPlace(row));
}
