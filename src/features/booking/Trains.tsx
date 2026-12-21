import { useState } from 'react';
import { Button, ExternalButton } from '@/components/ui/Button';
import type { Trip } from '@/features/trips/data';
import { rupees } from '@/lib/money';
import { trainsQuery, type Way } from './data';
import { PriceList } from './PriceList';
import { duration, Times } from './times';

/** More than this is a long scroll on a phone. */
const FIRST = 6;

export function Trains({ trip, way }: { trip: Trip; way: Way }) {
  const [all, setAll] = useState(false);

  return (
    <PriceList
      query={trainsQuery(trip, way)}
      loading="Checking trains and fares…"
      empty="No trains with reserved seats were found for this day."
      note={() => 'Earliest first. Fares are for 1 person.'}
      items={({ trains }) =>
        (all ? trains : trains.slice(0, FIRST)).map((train) => (
          <li key={train.number + train.departs} className="py-4">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
              <div className="min-w-0 basis-56 grow">
                <p className="font-semibold tabular-nums"><Times {...train} /></p>
                <p className="break-words">{train.number} {train.name}</p>
                <p className="text-sm text-muted">{train.from} to {train.to}, {duration(train.minutes)}</p>
                <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
                  {train.fares.map((fare) => (
                    <div key={fare.name}>
                      <dt className="text-sm text-muted">{fare.name}</dt>
                      <dd className="font-semibold tabular-nums">{rupees(fare.price)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <ExternalButton href={train.url} className="min-h-11 px-4" aria-label={`Book ${train.name} (opens in a new tab)`}>
                Book
              </ExternalButton>
            </div>
          </li>
        ))
      }
      after={({ trains }) =>
        !all && trains.length > FIRST && (
          <Button variant="secondary" className="mt-4" onClick={() => setAll(true)}>Show all {trains.length} trains</Button>
        )
      }
    />
  );
}
