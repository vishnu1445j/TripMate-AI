import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import type { Trip } from '@/features/trips/data';
import { formatTripDay, plural } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { flightSellersQuery, flightsQuery, type Flight, type Journey } from './data';
import { PriceList } from './PriceList';
import { SellersDialog } from './SellersDialog';
import { clock, daysLater, duration } from './times';

const forPeople = (people: number) => (people === 1 ? 'for 1 person' : `for ${people} people together`);

function Times({ departs, arrives }: Pick<Flight, 'departs' | 'arrives'>) {
  const later = daysLater(departs, arrives);
  return (
    <>
      {clock(departs)} to {clock(arrives)}
      {later > 0 && <span className="text-sm font-normal text-muted"> ({plural(later, 'day')} later)</span>}
    </>
  );
}

const stops = ({ via }: Flight) => (via.length === 0 ? 'Direct' : `${plural(via.length, 'stop')} (${via.join(', ')})`);

export function Flights({ trip, journey }: { trip: Trip; journey: Journey }) {
  const [chosen, setChosen] = useState<Flight | null>(null);
  const route = journey.flight!;

  return (
    <>
      <PriceList
        query={flightsQuery(trip, journey.way)}
        loading="Checking flights and prices…"
        empty="Google knows no flights for this route on this day."
        note={({ people }) => `Cheapest first. Prices are ${forPeople(people)}.`}
        items={({ flights }) =>
          flights.map((flight) => (
            <li key={flight.token} className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <p className="font-semibold tabular-nums"><Times {...flight} /></p>
                <p className="text-sm text-muted">{flight.airlines.join(', ')} {flight.numbers.join(', ')}</p>
                <p className="text-sm text-muted">{duration(flight.minutes)}, {stops(flight)}</p>
              </div>
              <div className="grid shrink-0 justify-items-end gap-1.5">
                <span className="text-lg font-semibold tabular-nums">{rupees(flight.price)}</span>
                <Button
                  variant="secondary"
                  className="min-h-11 px-4"
                  aria-label={`Book ${flight.airlines.join(', ')} at ${clock(flight.departs)}`}
                  onClick={() => setChosen(flight)}
                >
                  Book
                </Button>
              </div>
            </li>
          ))
        }
      />
      {chosen && (
        <SellersDialog
          title="Book this flight"
          query={flightSellersQuery(trip, journey.way, chosen.token)}
          priceNote={`Prices are ${forPeople(Math.min(trip.travelers, 9))}.`}
          fallback={{ label: 'See this route on Google Flights', url: route.url }}
          onClose={() => setChosen(null)}
        >
          <p className="font-semibold text-text"><Times {...chosen} /></p>
          <p>{chosen.from} to {chosen.to}, {formatTripDay(chosen.departs.split(' ')[0]!)}</p>
          <p>{chosen.airlines.join(', ')} {chosen.numbers.join(', ')}</p>
        </SellersDialog>
      )}
    </>
  );
}
