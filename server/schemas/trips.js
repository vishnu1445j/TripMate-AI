import { z } from 'zod';
import { CATEGORIES, DAY_PARTS, MAX_TRIP_DAYS, TRAVEL_STYLES, TRIP_STATUSES } from '../lib/constants.js';
import { countDays } from '../lib/dates.js';
import { isoDate, money, text } from './common.js';

/** An id from GET /api/places. Names are not accepted, so a trip can only go to a real place. */
const placeId = z.string({ error: 'Choose a city from the list.' }).regex(/^[a-z0-9-]{1,40}$/, 'Choose a city from the list.');

const fields = z.object({
  originId: placeId,
  destinationId: placeId,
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
export function findTripProblems({ origin, originPlace, destination, destinationPlace, startDate, endDate }) {
  const errors = {};
  // Two towns can share a name. Trips from before the city list have names only.
  const same =
    originPlace && destinationPlace
      ? originPlace.id === destinationPlace.id
      : origin.toLowerCase() === destination.toLowerCase();
  if (same) {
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

const stop = z.object({
  time: z.enum(DAY_PARTS, 'Choose morning, afternoon or evening.'),
  place: text('Place', 120),
  note: z.string().trim().max(400, 'Note can be at most 400 characters.').default(''),
});

const day = z.object({
  title: z.string().trim().max(120).default(''),
  stops: z.array(stop).max(20, 'A day can have at most 20 stops.'),
});

export const itineraryBody = z.object({ days: z.array(day).max(MAX_TRIP_DAYS) });
export const generateBody = z.object({ wish: z.string().trim().max(300, 'Use at most 300 characters.').default('') });

/** What the AI must send back. Longer texts are cut instead of refused. */
export const aiItinerary = z.object({
  days: z
    .array(
      z.object({
        title: z.string().transform((value) => value.trim().slice(0, 120)),
        stops: z
          .array(
            z.object({
              time: z.enum(DAY_PARTS),
              place: z.string().trim().min(1).transform((value) => value.slice(0, 120)),
              note: z.string().transform((value) => value.trim().slice(0, 400)),
            })
          )
          .min(1)
          .transform((stops) => stops.slice(0, 20)),
      })
    )
    .min(1),
  tips: z.array(z.string().trim().min(1).transform((value) => value.slice(0, 300))).transform((tips) => tips.slice(0, 6)),
});
