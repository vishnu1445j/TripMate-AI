import { createCache } from '../lib/cache.js';
import { AppError } from '../lib/errors.js';

const ENDPOINT = 'https://ir.railcore.tech/v1/journeys/search';
const TIMEOUT_MS = 20_000;
// Train fares rarely change, and the free plan has only 500 searches a month.
const CACHE_MS = 12 * 60 * 60 * 1000;
const TRY_AGAIN = 'Trains did not load. Please try again, or use the link to ConfirmTkt.';
const MESSAGES = {
  401: 'The train key on this server is not accepted. Ask the owner to check it.',
  402: 'Train checks for this month are used up. The link to ConfirmTkt still works.',
  403: 'The train key on this server is not allowed to do this. Ask the owner to check it.',
  429: 'Too many train checks right now. Try again later, or use the link to ConfirmTkt.',
};

/** Trains and their fares from RailCore, an independent service that is not part of Indian Railways. */
export function createTrains({ RAILCORE_KEY: key }) {
  const answers = createCache({ maxAgeMs: CACHE_MS, maxItems: 300 });

  /** Returns { trains, checkedAt } for all stations of both cities. */
  async function search({ from, to, date }) {
    if (!key) throw new AppError(503, 'Train fares are not set up on this server yet.');
    const query = new URLSearchParams({ from, to, date, match: 'city', trains: 'reserved' }).toString();
    const known = answers.get(query);
    if (known) return known;

    let status;
    let body;
    try {
      const response = await fetch(`${ENDPOINT}?${query}`, {
        headers: { 'X-RailCore-Key': key },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      status = response.status;
      body = await response.json();
    } catch (error) {
      console.error(`[trains] failed: ${error.message}`);
      throw new AppError(504, TRY_AGAIN);
    }
    const code = body?.error?.code;
    const trains = code === 'NO_TRAINS_FOUND' ? [] : body?.data?.trains;
    if ((status !== 200 && code !== 'NO_TRAINS_FOUND') || !Array.isArray(trains)) {
      console.error(`[trains] answered ${status}: ${code}`);
      throw new AppError(MESSAGES[status] ? 503 : 502, MESSAGES[status] ?? TRY_AGAIN);
    }
    return answers.set(query, { trains, checkedAt: new Date().toISOString() });
  }

  return { enabled: Boolean(key), search };
}
