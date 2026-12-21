import { countDays } from '../lib/dates.js';
import { getTripWeather } from './weather.js';

const placeText = (name, place) => (place?.region ? `${name}, ${place.region}` : name);

const WEATHER_WAIT_MS = 2500;

/** Weather is a bonus for the AI. When it does not load quickly, the AI simply is not told about it. */
async function weatherText(trip) {
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(resolve, WEATHER_WAIT_MS, null); });
  const weather = await Promise.race([getTripWeather(trip).catch(() => null), late]);
  clearTimeout(timer);
  if (!weather) return null;
  const unit = weather.kind === 'forecast' ? '% chance of rain' : ' mm rain';
  const days = weather.days.map((day) => `${day.date} ${day.min} to ${day.max}°C, ${day.rain ?? 0}${unit}`);
  return `${weather.kind === 'forecast' ? 'Weather forecast' : 'Weather on these dates in an earlier year'}: ${days.join('; ')}`;
}

/** What the AI may know about a trip. Never the person's name or email. */
export async function describeTrip(trip) {
  const lines = [
    `From: ${placeText(trip.origin, trip.originPlace)}`,
    `To: ${placeText(trip.destination, trip.destinationPlace)}`,
    `Dates: ${trip.startDate} to ${trip.endDate} (${countDays(trip.startDate, trip.endDate)} days)`,
    `People: ${trip.travelers}`,
    `Travel style: ${trip.travelStyle}`,
    `Interests: ${trip.interests.join(', ') || 'not given'}`,
    await weatherText(trip),
  ];
  return lines.filter(Boolean).join('\n');
}
