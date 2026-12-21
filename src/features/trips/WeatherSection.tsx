import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { formatShortDay, formatTripDay } from '@/lib/dates';
import type { Trip } from './data';
import { describeSky, weatherQuery, type Weather } from './weather';

const inlineLink = 'font-medium text-primary underline underline-offset-4';

function explain({ kind, days, complete }: Weather) {
  if (kind === 'pastYear') {
    return `It is too early for a forecast. This is what these dates were like in ${days[0]!.date.slice(0, 4)}.`;
  }
  return complete ? null : `The forecast reaches ${formatShortDay(days.at(-1)!.date)} for now. Later days will appear by themselves.`;
}

function Days({ weather }: { weather: Weather }) {
  const note = explain(weather);
  return (
    <>
      {note && <p className="mb-3 text-muted">{note}</p>}
      <ul
        tabIndex={0}
        aria-label="Weather by day"
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:px-0"
      >
        {weather.days.map(({ date, code, max, min, rain }) => {
          const { label, Icon } = describeSky(code);
          return (
            <li key={date} className="grid w-26 shrink-0 content-start gap-1 rounded-xl border border-line bg-surface p-3 text-sm">
              <span className="font-medium">{weather.kind === 'forecast' ? formatTripDay(date) : formatShortDay(date)}</span>
              <Icon size={24} aria-hidden="true" className="my-1 text-primary" />
              <span>{label}</span>
              <span className="tabular-nums">
                <span className="font-semibold">{Math.round(max)}°</span>{' '}
                <span className="text-muted">{Math.round(min)}°</span>
              </span>
              {rain !== null && rain >= 1 && (
                <span className="text-muted tabular-nums">
                  {weather.kind === 'forecast' ? `${Math.round(rain)}% rain` : `${Math.round(rain)} mm rain`}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-muted">
        Weather data by{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline underline-offset-2">Open-Meteo</a>
      </p>
    </>
  );
}

export function WeatherSection({ trip }: { trip: Trip }) {
  const { data, error, isPending, refetch, isFetching } = useQuery(weatherQuery(trip));
  if (trip.destinationPlace && data === null) return null;

  return (
    <section>
      <h2 className="mb-3 font-heading text-xl font-semibold">Weather in {trip.destination}</h2>
      {!trip.destinationPlace ? (
        <p className="text-muted">
          This trip was saved before cities came from a list.{' '}
          <Link to="edit" className={inlineLink}>Choose {trip.destination} again</Link> to see the weather.
        </p>
      ) : data ? (
        <Days weather={data} />
      ) : error ? (
        <div className="grid justify-items-start gap-3">
          <p className="text-muted">{error.message}</p>
          <Button variant="secondary" loading={isFetching} onClick={() => refetch()}>Try again</Button>
        </div>
      ) : (
        isPending && <p role="status" className="text-muted">Loading the weather…</p>
      )}
    </section>
  );
}
