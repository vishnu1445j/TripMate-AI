import { ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Meter } from '@/components/ui/Meter';
import { PageMessage } from '@/components/ui/PageState';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { formatRange } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { useTrips, type Trip } from './data';
import { currentTrip, tripPhase, whenText } from './timing';
import { MoneyLeft } from './MoneyLeft';

function CurrentTrip({ trip }: { trip: Trip }) {
  const expenseLink = useExpenseLink();
  return (
    <section aria-labelledby="current-trip" className="rounded-2xl bg-[#00495a] p-5 text-white sm:p-8">
      <p className="text-white/80">{whenText(trip)}</p>
      {/* The dotted route from the logo */}
      <div className="mt-3 flex items-center gap-3 font-heading">
        <span className="max-w-[35%] truncate text-lg text-white/80">{trip.origin}</span>
        <span aria-hidden="true" className="min-w-6 flex-1 border-t-3 border-dotted border-white/50 sm:max-w-40" />
        <span aria-hidden="true" className="size-3 shrink-0 rounded-full bg-[#f2a31b]" />
        <h2 id="current-trip" className="min-w-0 text-3xl font-semibold break-words sm:text-4xl">
          <span className="sr-only">Your trip to </span>{trip.destination}
        </h2>
      </div>
      <p className="mt-1 text-white/80">{formatRange(trip.startDate, trip.endDate)}</p>

      <div className="mt-8">
        <MoneyLeft trip={trip} onDark />
      </div>

      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          to={`/trips/${trip.id}`}
          className="inline-flex min-h-12 items-center rounded-xl bg-white px-5 font-semibold text-[#00495a] outline-white transition hover:bg-white/90 active:scale-[0.98]"
        >
          Open trip
        </Link>
        <Link
          {...expenseLink('new')}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/60 px-5 font-semibold outline-white transition hover:bg-white/10 active:scale-[0.98]"
        >
          <Plus size={20} aria-hidden="true" />
          Add expense
        </Link>
      </div>
    </section>
  );
}

function TripList({ title, trips }: { title: string; trips: Trip[] }) {
  if (trips.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      <ul className="mt-3 divide-y divide-line border-y border-line">
        {trips.map((trip) => (
          <li key={trip.id}>
            <Link
              to={`/trips/${trip.id}`}
              className="-mx-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-xl px-3 py-4 transition-colors hover:bg-secondary sm:grid-cols-[minmax(0,1fr)_14rem_auto]"
            >
              <span className="min-w-0">
                <span className="block text-lg font-semibold break-words">{trip.destination}</span>
                <span className="block text-sm text-muted">
                  {tripPhase(trip) === 'upcoming' && `${whenText(trip)}, `}
                  {formatRange(trip.startDate, trip.endDate)}
                </span>
              </span>
              <span className="col-span-2 row-start-2 grid gap-1.5 text-sm tabular-nums sm:col-span-1 sm:row-start-auto">
                <span>
                  {rupees(trip.spent)} <span className="text-muted">of {rupees(trip.budget)} spent</span>
                </span>
                <Meter value={trip.spent} max={trip.budget} />
              </span>
              <ChevronRight size={20} aria-hidden="true" className="text-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TripsPage() {
  const trips = useTrips();

  if (trips.length === 0) {
    return (
      <PageMessage title="Plan your first trip" action={<ButtonLink to="/trips/new">New trip</ButtonLink>}>
        <title>My trips | TripMate</title>
        Choose a place, your dates and a budget. Then add what you spend, and see what is left.
      </PageMessage>
    );
  }

  const current = currentTrip(trips);
  const others = trips.filter((trip) => trip !== current);
  const inPhase = (...phases: string[]) => others.filter((trip) => phases.includes(tripPhase(trip)));

  return (
    <div className="mx-auto max-w-5xl px-5 py-8">
      <title>My trips | TripMate</title>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-4xl font-semibold">My trips</h1>
        <ButtonLink to="/trips/new">New trip</ButtonLink>
      </div>
      {current && <CurrentTrip trip={current} />}
      {/* The server sends the latest trip first. Coming trips read better with the nearest one first. */}
      <TripList title="Coming up" trips={inPhase('now', 'upcoming').reverse()} />
      <TripList title="Past" trips={inPhase('past')} />
      <TripList title="Cancelled" trips={inPhase('cancelled')} />
    </div>
  );
}
