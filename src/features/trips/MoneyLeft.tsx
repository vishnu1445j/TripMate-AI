import { Meter } from '@/components/ui/Meter';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/dates';
import { rupees } from '@/lib/money';
import type { Trip } from './data';
import { daysLeft, tripPhase } from './timing';

/** The answer people open the app for: how much is left, and how much that is per day. */
export function MoneyLeft({ trip, onDark = false }: { trip: Trip; onDark?: boolean }) {
  const quiet = onDark ? 'text-white/80' : 'text-muted';
  const over = trip.remaining < 0;
  const days = daysLeft(trip);

  return (
    <div className="tabular-nums">
      <p className={cn('font-heading text-4xl leading-tight font-semibold', onDark && 'sm:text-5xl')}>
        {rupees(Math.abs(trip.remaining))}{' '}
        <span className={cn('font-normal', over ? (onDark ? 'text-[#ff9c92]' : 'text-danger') : quiet)}>
          {over ? 'over budget' : tripPhase(trip) === 'past' ? 'not spent' : 'left to spend'}
        </span>
      </p>
      <div className="mt-4 mb-2.5"><Meter value={trip.spent} max={trip.budget} onDark={onDark} delay={0} /></div>
      <p className={quiet}>
        {rupees(trip.spent)} spent of {rupees(trip.budget)}.
        {!over && days > 0 && ` That leaves ${rupees(Math.floor(trip.remaining / days))} a day for ${plural(days, 'day')}.`}
      </p>
    </div>
  );
}
