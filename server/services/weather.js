import { createCache } from '../lib/cache.js';
import { shiftDays, shiftYears } from '../lib/dates.js';
import { openMeteo } from '../lib/openMeteo.js';

const DOWN = 'The weather did not load. Please try again in a minute.';
const HOUR_MS = 3_600_000;
const FORECAST_DAYS = 16; // The most Open-Meteo gives.
const ARCHIVE_DELAY_DAYS = 7;

const answers = createCache({ maxAgeMs: HOUR_MS });

async function daily(host, path, place, params, fields) {
  const query = {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone,
    daily: fields.join(','),
    ...params,
  };
  const key = JSON.stringify([path, query]);
  const known = answers.get(key);
  if (known) return known;
  const { daily: values } = (await openMeteo(host, path, query, DOWN)) ?? {};
  if (!values) return [];
  const [code, max, min, rain] = fields.map((field) => values[field]);
  const days = values.time.map((date, i) => ({ date, code: code[i], max: max[i], min: min[i], rain: rain[i] }));
  // The last days of a range can still be empty.
  return answers.set(key, days.filter((day) => day.max !== null && day.min !== null));
}

/** The latest earlier year in which these dates are already measured. The archive runs a few days behind. */
function lastMeasured(date, today) {
  const limit = shiftDays(today, -ARCHIVE_DELAY_DAYS);
  let years = 1;
  while (shiftYears(date, -years) > limit) years++;
  return years;
}

/**
 * Weather for the days of a trip that are still to come.
 * "forecast": a real forecast; rain is a chance in %. "pastYear": too early for a forecast, so what the
 * same dates were like the last time; rain is in mm. null: nothing to show.
 */
export async function getTripWeather({ destinationPlace: place, startDate, endDate }) {
  if (!place) return null;
  const forecast = await daily('api', 'forecast', place, { forecast_days: FORECAST_DAYS }, [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_probability_max',
  ]);
  // The first day is today at the destination, whatever the time zone of this server is.
  const today = forecast[0]?.date;
  if (!today || endDate < today) return null;
  const days = forecast.filter(({ date }) => date >= startDate && date <= endDate);
  if (days.length > 0) return { kind: 'forecast', days, complete: days.at(-1).date === endDate };

  const years = lastMeasured(endDate, today);
  const range = { start_date: shiftYears(startDate, -years), end_date: shiftYears(endDate, -years) };
  const past = await daily('archive-api', 'archive', place, range, [
    'weather_code',
    'temperature_2m_max',
    'temperature_2m_min',
    'precipitation_sum',
  ]);
  return past.length > 0 ? { kind: 'pastYear', days: past, complete: true } : null;
}
