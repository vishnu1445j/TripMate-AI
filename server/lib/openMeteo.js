import { AppError } from './errors.js';

const TIMEOUT_MS = 6000;
const TRIES = 2;

/** Calls Open-Meteo (free, no key). Returns null when it says the request itself is wrong, such as an unknown id. */
export async function openMeteo(host, path, params, failMessage) {
  const url = `https://${host}.open-meteo.com/v1/${path}?${new URLSearchParams(params)}`;
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (response.status >= 400 && response.status < 500 && response.status !== 429) return null;
      if (response.ok) return await response.json();
      console.warn(`[open-meteo] ${host} answered ${response.status}`);
    } catch (error) {
      console.warn(`[open-meteo] ${host} failed: ${error.message}`);
    }
  }
  throw new AppError(503, failMessage);
}
