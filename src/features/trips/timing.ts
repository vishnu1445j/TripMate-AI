import { addDays, countDays, formatDay, today } from '@/lib/dates';
import type { Trip } from './data';

export type Phase = 'now' | 'upcoming' | 'past' | 'cancelled';
type Dated = Pick<Trip, 'startDate' | 'endDate' | 'status'>;

/** Comes from the dates, so nobody has to mark a trip as started or finished. */
export function tripPhase({ startDate, endDate, status }: Dated, now = today()): Phase {
  if (status === 'cancelled') return 'cancelled';
  if (now < startDate) return 'upcoming';
  return now > endDate ? 'past' : 'now';
}

export function whenText(trip: Dated, now = today()): string {
  switch (tripPhase(trip, now)) {
    case 'cancelled':
      return 'Cancelled';
    case 'past':
      return `Ended on ${formatDay(trip.endDate)}`;
    case 'now':
      return `Day ${countDays(trip.startDate, now)} of ${countDays(trip.startDate, trip.endDate)}`;
    case 'upcoming':
      return trip.startDate === addDays(now, 1)
        ? 'Starts tomorrow'
        : `Starts in ${countDays(now, trip.startDate) - 1} days`;
  }
}

/** Days that can still cost money. A trip that has not started counts all its days. */
export function daysLeft(trip: Dated, now = today()): number {
  const phase = tripPhase(trip, now);
  if (phase === 'past' || phase === 'cancelled') return 0;
  return countDays(phase === 'now' ? now : trip.startDate, trip.endDate);
}

/** The trip someone most likely means right now: the one they are on, or else the next one. */
export function currentTrip<T extends Dated>(trips: T[], now = today()): T | undefined {
  const byStart = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate));
  return (
    byStart.find((trip) => tripPhase(trip, now) === 'now') ??
    byStart.find((trip) => tripPhase(trip, now) === 'upcoming')
  );
}
