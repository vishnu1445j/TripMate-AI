import { ExternalLink } from 'lucide-react';
import { addDays } from '@/lib/dates';
import type { Trip } from './data';

const query = (values: Record<string, string>) => new URLSearchParams(values).toString();

/** Real fares and rooms are on these sites. The app never shows made-up ones. */
function bookingSites({ origin, destination, destinationPlace, startDate, endDate, travelers }: Trip) {
  const stay = [destination, destinationPlace?.region].filter(Boolean).join(', ');
  const checkout = endDate > startDate ? endDate : addDays(startDate, 1); // Hotels need at least one night.
  const flight = `Flights from ${origin} to ${destination} on ${startDate} through ${endDate}`;
  return [
    { label: 'Trains', site: 'IRCTC', href: 'https://www.irctc.co.in/nget/train-search' },
    { label: 'Buses', site: 'redBus', href: 'https://www.redbus.in/' },
    { label: 'Flights', site: 'Google Flights', href: `https://www.google.com/travel/flights?${query({ q: flight })}` },
    {
      label: 'Hotels',
      site: 'Booking.com',
      href: `https://www.booking.com/searchresults.html?${query({ ss: stay, checkin: startDate, checkout, group_adults: String(travelers) })}`,
    },
  ];
}

export function BookLinks({ trip }: { trip: Trip }) {
  return (
    <section>
      <h2 className="font-heading text-xl font-semibold">Book tickets and a stay</h2>
      <p className="mt-1 text-muted">Compare real prices on these sites, then add what you pay as an expense.</p>
      <ul className="mt-4 grid grid-cols-2 gap-2">
        {bookingSites(trip).map(({ label, site, href }) => (
          <li key={site}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-14 items-center justify-between gap-2 rounded-xl border border-control bg-surface px-3.5 py-2 transition hover:bg-secondary active:scale-[0.98]"
            >
              <span>
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted">{site}{' '}<span className="sr-only">(opens in a new tab)</span></span>
              </span>
              <ExternalLink size={16} aria-hidden="true" className="shrink-0 text-muted" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
