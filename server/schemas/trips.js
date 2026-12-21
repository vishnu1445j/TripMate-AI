import { z } from 'zod';
import { CATEGORIES, MAX_TRIP_DAYS, TRAVEL_STYLES, TRIP_STATUSES } from '../lib/constants.js';
import { countDays } from '../lib/dates.js';
import { isoDate, money, text } from './common.js';

const place = (label) =>
  text(label, 80).transform((value) => {
    const clean = value.replace(/\s+/g, ' ');
    // Only fix names typed fully in lower case; leave "McLeod Ganj" alone.
    return clean === clean.toLowerCase() ? clean.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()) : clean;
  });

const fields = z.object({
  origin: place('Starting city'),
  destination: place('Destination'),
  startDate: isoDate,
  endDate: isoDate,
  travelers: z.number('Travelers must be a number.').int().min(1, 'At least 1 traveler is needed.').max(50),
  budget: money('Budget'),
});

// No defaults here: with .partial() a default would silently overwrite saved values on update.
const optionalFields = z
  .object({
    travelStyle: z.enum(TRAVEL_STYLES),
    interests: z.array(z.string().trim().min(1).max(40)).max(20),
    status: z.enum(TRIP_STATUSES),
    image: z.union([z.literal(''), z.url({ protocol: /^https$/ }).max(500)]),
    estimates: z.object(Object.fromEntries(CATEGORIES.map((key) => [key, money('Estimate')]))).partial(),
  })
  .partial();

/** Rules that need more than one field. Also used on the merged result of an update. */
export function findTripProblems({ origin, destination, startDate, endDate }) {
  const errors = {};
  if (origin.toLowerCase() === destination.toLowerCase()) {
    errors.destination = 'Destination must be different from the starting city.';
  }
  if (endDate < startDate) {
    errors.endDate = 'End date cannot be before the start date.';
  } else if (countDays(startDate, endDate) > MAX_TRIP_DAYS) {
    errors.endDate = `A trip can be at most ${MAX_TRIP_DAYS} days.`;
  }
  return errors;
}

export const createTripBody = fields.extend(optionalFields.shape);
export const updateTripBody = fields.partial().extend(optionalFields.shape);

export const planBody = z.object({ plan: z.record(z.string(), z.unknown(), 'Plan is required.') });
