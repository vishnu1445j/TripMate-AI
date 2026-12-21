import { Bus, Plane, TrainFront, type LucideIcon } from 'lucide-react';
import { Fragment, useState, type ReactNode } from 'react';
import { Button, ButtonLink, ExternalButton } from '@/components/ui/Button';
import { Choice, ChoiceGroup } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { Spinner } from '@/components/ui/Spinner';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { useTrip } from '@/features/trips/data';
import { rupees } from '@/lib/money';
import { countDays, formatShortDay, formatTripDay, today } from '@/lib/dates';
import { useBooking, type Estimate, type Journey, type Route, type Way } from './data';
import { Flights } from './Flights';
import { Hotels } from './Hotels';
import { Trains } from './Trains';

/** IRCTC opens a train this many days before it leaves. */
const TRAIN_OPENS_DAYS = 60;
/** A stop closer than this counts as being in the city. */
const IN_CITY_KM = 15;

/** Says so when the station or airport is in another town. */
function stopsText(route: Route, journey: Journey) {
  const far = [
    { stop: route.from, city: journey.from },
    { stop: route.to, city: journey.to },
  ].filter(({ stop }) => stop.km > IN_CITY_KM);
  const names = `${route.from.name} to ${route.to.name}`;
  return far.length > 0
    ? `${names}. ${far.map(({ stop, city }) => `${stop.name} is about ${stop.km} km from ${city}`).join('. ')}.`
    : names;
}

const range = ({ low, high }: Estimate) => `${rupees(low)} to ${rupees(high)}`;

type ModeProps = {
  Icon: LucideIcon;
  title: string;
  journey: Journey;
  route: Route | null;
  missing: string;
  note?: string | false;
  /** Usual fares, shown under the stops. */
  usual?: ReactNode;
  action: ReactNode;
  children?: ReactNode;
};

function Mode({ Icon, title, journey, route, missing, note, usual, action, children }: ModeProps) {
  return (
    <section className="border-t border-line py-5">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 basis-64 grow items-start gap-3.5">
          <Icon size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-primary" />
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="text-muted">{route ? stopsText(route, journey) : missing}</p>
            {route && usual}
            {route && note && <p className="mt-1 text-muted">{note}</p>}
          </div>
        </div>
        {route && action}
      </div>
      {route && children && <div className="mt-5">{children}</div>}
    </section>
  );
}

function Ways({ journey, prices, trains }: { journey: Journey; prices: boolean; trains: boolean }) {
  const trip = useTrip();
  const [flightsShown, setFlightsShown] = useState(false);
  const [trainsShown, setTrainsShown] = useState(false);
  const { bus, train, flight, date } = journey;
  const trainsOpen = countDays(today(), date) - 1 <= TRAIN_OPENS_DAYS;

  return (
    <div>
      <Mode
        Icon={Bus}
        title="Bus"
        journey={journey}
        route={bus}
        missing={`No buses on redBus between ${journey.from} and ${journey.to}.`}
        usual={bus && <p className="mt-1">Estimate: <strong className="font-semibold tabular-nums">{range(bus.estimate)}</strong> each</p>}
        action={<ExternalButton href={bus?.url}>See buses and fares</ExternalButton>}
      />
      <Mode
        Icon={TrainFront}
        title="Train"
        journey={journey}
        route={train}
        missing={`No railway station near ${journey.from} or ${journey.to}, or both use the same one.`}
        note={!trainsOpen && `Trains can be booked from ${TRAIN_OPENS_DAYS} days before.`}
        usual={
          train && !trainsShown && (
            <>
              <p className="mt-1">Estimate for each person:</p>
              <dl className="mt-1 grid w-fit grid-cols-[auto_auto] gap-x-5 gap-y-0.5">
                {train.estimate.map((item) => (
                  <Fragment key={item.name}>
                    <dt className="text-muted">{item.name}</dt>
                    <dd className="font-semibold tabular-nums">{range(item)}</dd>
                  </Fragment>
                ))}
              </dl>
            </>
          )
        }
        action={
          trains && trainsOpen ? (
            !trainsShown && <Button onClick={() => setTrainsShown(true)}>Show trains and fares</Button>
          ) : (
            <ExternalButton href={train?.url}>See trains and fares</ExternalButton>
          )
        }
      >
        {trainsShown && <Trains trip={trip} way={journey.way} />}
      </Mode>
      <Mode
        Icon={Plane}
        title="Flight"
        journey={journey}
        route={flight}
        missing={`No airport near ${journey.from} or ${journey.to}, or both use the same one.`}
        action={
          prices ? (
            !flightsShown && <Button onClick={() => setFlightsShown(true)}>Show flights and prices</Button>
          ) : (
            <ExternalButton href={flight?.url}>See flights and fares</ExternalButton>
          )
        }
      >
        {prices && flightsShown && <Flights trip={trip} journey={journey} />}
      </Mode>
      {(bus || train) && (
        <p className="border-t border-line pt-4 text-sm text-muted">
          Estimates come from the distance, not from live fares. Holidays, late booking and premium trains such as Vande
          Bharat or Rajdhani cost more. The booking site shows the exact fare.
        </p>
      )}
    </div>
  );
}

export function BookTab() {
  const trip = useTrip();
  const expenseLink = useExpenseLink();
  const { data, error, refetch, isFetching } = useBooking(trip);
  const [way, setWay] = useState<Way>(trip.startDate < today() ? 'back' : 'going');
  const [hotelsShown, setHotelsShown] = useState(false);

  if (trip.endDate < today()) {
    return <p className="max-w-prose text-muted">This trip is over, so there is nothing left to book.</p>;
  }
  if (!trip.originPlace || !trip.destinationPlace) {
    return (
      <div className="grid max-w-prose justify-items-start gap-4">
        <h2 className="font-heading text-2xl font-semibold">Choose your cities again</h2>
        <p className="text-muted">
          This trip was saved before cities came from a list. Open it, check both cities and save, and the right buses,
          trains and flights show up here.
        </p>
        <ButtonLink to="../edit" relative="path">Check the cities</ButtonLink>
      </div>
    );
  }
  if (!data) {
    return error ? (
      <div className="grid justify-items-start gap-4">
        <Notice tone="danger">{error.message}</Notice>
        <Button loading={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>
    ) : (
      <p role="status" className="flex items-center gap-3 text-muted"><Spinner /> Getting your links ready…</p>
    );
  }

  const journey = data.journeys.find((item) => item.way === way)!;
  const { stay, prices, trains } = data;

  return (
    <div className="max-w-3xl">
      <h2 className="font-heading text-2xl font-semibold">Tickets</h2>
      <p className="mt-2 max-w-prose text-muted">
        Every button opens your route on your date, so you do not have to search again.
      </p>
      <div className="mt-5">
        <ChoiceGroup label="Which journey">
          {data.journeys.map((item) => (
            <Choice key={item.way} name="way" checked={item.way === way} onChange={() => setWay(item.way)}>
              {item.way === 'going' ? 'Going' : 'Coming back'}, {formatTripDay(item.date)}
            </Choice>
          ))}
        </ChoiceGroup>
      </div>
      <div className="mt-6">
        {journey.date < today() ? (
          <p className="text-muted">This day is over.</p>
        ) : (
          <Ways key={way} journey={journey} prices={prices} trains={trains} />
        )}
      </div>

      <section className="mt-6 border-t border-line pt-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className="basis-64 grow">
            <h2 className="font-heading text-2xl font-semibold">Hotels</h2>
            <p className="mt-1 text-muted">
              {trip.destination}, {formatShortDay(stay.checkIn)} to {formatShortDay(stay.checkOut)}
            </p>
          </div>
          {prices ? (
            !hotelsShown && <Button onClick={() => setHotelsShown(true)}>Show hotels and prices</Button>
          ) : (
            <ExternalButton href={stay.url}>See rooms and prices</ExternalButton>
          )}
        </div>
        {prices && hotelsShown && <div className="mt-5"><Hotels trip={trip} stay={stay} /></div>}
      </section>

      <section className="mt-10 rounded-2xl bg-secondary p-5">
        <h2 className="font-semibold">Booked something?</h2>
        <p className="mt-1 text-muted">Add what you paid, and your budget stays right.</p>
        <ButtonLink {...expenseLink('new')} className="mt-4">Add expense</ButtonLink>
      </section>
      <p className="mt-6 text-sm text-muted">
        {trains && 'Trains and their fares come from RailCore, which is not part of Indian Railways or IRCTC. '}
        {prices
          ? 'Flight and hotel prices come from Google. It gets your cities, dates and number of people, not your name. '
          : ''}
        You book and pay on redBus, ConfirmTkt, {prices ? 'or the site you choose' : 'Google Flights or Booking.com'}, not here.
      </p>
    </div>
  );
}
