import * as z from 'zod';
import type { Place } from '@/features/places/data';
import { countDays, today } from '@/lib/dates';
import { moneyText } from '@/lib/moneyText';
import { TRAVEL_STYLES, type Trip } from './data';

const MAX_TRIP_DAYS = 30;

export const INTERESTS = ['Forts and history', 'Temples', 'Nature', 'Beaches', 'Food', 'Shopping', 'Adventure', 'Nightlife'];

/** Text means something was typed but no city was chosen yet. */
const city = (emptyMessage: string) =>
  z.custom<Place | string>().transform((value, context): Place => {
    if (typeof value === 'object') return value;
    context.addIssue(value.trim() ? 'Choose a city from the list.' : emptyMessage);
    return z.NEVER;
  });

const whereAndWhen = z.object({
  origin: city('Enter the city you start from.'),
  destination: city('Enter where you are going.'),
  startDate: z.iso.date('Choose the first day.'),
  endDate: z.iso.date('Choose the last day.'),
});
type WhereAndWhen = z.output<typeof whereAndWhen>;

// These rules compare two fields. They must also run while the later steps are still empty.
const when = ({ value }: { value: unknown }) => whereAndWhen.safeParse(value).success;

/** savedStart: a trip that has begun keeps its first day while other things change. */
export const tripSchema = (savedStart?: string) => whereAndWhen
  .extend({
    travelers: z
      .string()
      .regex(/^\d+$/, 'Enter how many people are going.')
      .transform(Number)
      .refine((count) => count >= 1 && count <= 50, 'Enter a number from 1 to 50.'),
    budget: moneyText('Enter your budget.').refine((value) => value > 0, 'Enter a budget above ₹0.'),
    travelStyle: z.enum(TRAVEL_STYLES),
    interests: z.array(z.string()),
  })
  .refine((trip: WhereAndWhen) => trip.origin.id !== trip.destination.id, {
    path: ['destination'],
    error: 'Choose a place different from your starting city.',
    when,
  })
  .refine((trip: WhereAndWhen) => trip.startDate === savedStart || trip.startDate >= today(), {
    path: ['startDate'],
    error: 'The first day cannot be before today.',
    when,
  })
  .refine((trip: WhereAndWhen) => trip.endDate >= trip.startDate, {
    path: ['endDate'],
    error: 'The last day cannot be before the first day.',
    when,
  })
  .refine((trip: WhereAndWhen) => countDays(trip.startDate, trip.endDate) <= MAX_TRIP_DAYS, {
    path: ['endDate'],
    error: `A trip can be at most ${MAX_TRIP_DAYS} days.`,
    when,
  });

/** What is typed in the form: numbers are still text. */
export type TripDraft = z.input<ReturnType<typeof tripSchema>>;

export const toDraft = (trip: Trip): TripDraft => ({
  origin: trip.originPlace ?? trip.origin,
  destination: trip.destinationPlace ?? trip.destination,
  startDate: trip.startDate,
  endDate: trip.endDate,
  travelers: String(trip.travelers),
  budget: String(trip.budget),
  travelStyle: trip.travelStyle,
  interests: trip.interests,
});
