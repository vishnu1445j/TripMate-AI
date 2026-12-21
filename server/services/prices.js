import { createCache } from '../lib/cache.js';
import { AppError } from '../lib/errors.js';

const ENDPOINT = 'https://serpapi.com/search.json';
const TIMEOUT_MS = 25_000;
// Fares change during the day, but the free plan has only 250 searches a month.
const CACHE_MS = 60 * 60 * 1000;
const NOT_SET_UP = 'Prices are not set up on this server yet.';
const TRY_AGAIN = 'Prices did not load. Please try again, or use the link to the booking site.';

/** Flight and hotel prices from Google, through SerpApi. The key stays on the server. */
export function createPrices({ SERPAPI_KEY: key }) {
  const answers = createCache({ maxAgeMs: CACHE_MS, maxItems: 300 });

  /** Returns { data, checkedAt }. data is null when Google knows nothing for this search. */
  async function search(engine, params) {
    if (!key) throw new AppError(503, NOT_SET_UP);
    const query = new URLSearchParams({ engine, hl: 'en', gl: 'in', currency: 'INR', ...params }).toString();
    const known = answers.get(query);
    if (known) return known;

    let status;
    let data;
    try {
      const response = await fetch(`${ENDPOINT}?${query}&api_key=${encodeURIComponent(key)}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      status = response.status;
      data = await response.json();
    } catch (error) {
      console.error(`[prices] ${engine} failed: ${error.message}`);
      throw new AppError(504, TRY_AGAIN);
    }
    // An empty result comes as an error text with status 200.
    if (status === 200 && /hasn't returned any results/i.test(data.error ?? '')) data = null;
    else if (status !== 200 || data.error) {
      console.error(`[prices] ${engine} answered ${status}: ${String(data.error).replaceAll(key, '***').slice(0, 300)}`);
      if (status === 401) throw new AppError(503, 'The price key on this server is not accepted. Ask the owner to check it.');
      if (status === 429) throw new AppError(503, 'Price checks for this month are used up. The links to the booking sites still work.');
      throw new AppError(502, TRY_AGAIN);
    }
    return answers.set(query, { data, checkedAt: new Date().toISOString() });
  }

  return { enabled: Boolean(key), search };
}
