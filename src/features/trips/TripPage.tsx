import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, NavLink, Outlet, useParams } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { PageLoading, PageMessage } from '@/components/ui/PageState';
import { cn } from '@/lib/cn';
import { formatRange, plural } from '@/lib/dates';
import { tripsQuery } from './data';
import { whenText } from './timing';

const TABS = [
  { to: '.', label: 'Overview' },
  { to: 'plan', label: 'Plan' },
  { to: 'book', label: 'Book' },
  { to: 'budget', label: 'Budget' },
  { to: 'expenses', label: 'Expenses' },
  { to: 'assistant', label: 'Ask AI' },
];

export function TripPage() {
  const { tripId } = useParams();
  const { data: trips, isFetching } = useQuery(tripsQuery);
  const trip = trips?.find((item) => item.id === tripId);

  if (!trip) {
    // A trip that was just created is still on its way into the list.
    if (isFetching) return <PageLoading label="Opening your trip" />;
    return (
      <PageMessage title="Trip not found" action={<ButtonLink to="/trips">Go to my trips</ButtonLink>}>
        It may have been deleted, or the link is wrong.
      </PageMessage>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-6">
      <title>{`${trip.destination} | TripMate`}</title>
      <Link to="/trips" className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-text">
        <ArrowLeft size={18} aria-hidden="true" />
        My trips
      </Link>
      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-4xl font-semibold break-words">{trip.destination}</h1>
          <p className="mt-1 text-muted">
            From {trip.origin}, {formatRange(trip.startDate, trip.endDate)}, {plural(trip.travelers, 'person', 'people')}
          </p>
          <p className="mt-1 font-medium">{whenText(trip)}</p>
        </div>
        <ButtonLink variant="secondary" to="edit">Edit trip</ButtonLink>
      </div>

      <nav aria-label="Trip" className="-mx-5 mt-6 overflow-x-auto [scrollbar-width:none] border-b border-line px-5 lg:mx-0 lg:px-0">
        <ul className="flex justify-between sm:justify-start sm:gap-1">
          {TABS.map(({ to, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'flex min-h-12 items-center border-b-2 px-1 text-[0.9375rem] font-medium transition-colors sm:px-4 sm:text-base',
                    isActive ? 'border-primary text-primary' : 'border-transparent text-muted hover:text-text'
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="py-8"><Outlet context={trip} /></div>
    </div>
  );
}
