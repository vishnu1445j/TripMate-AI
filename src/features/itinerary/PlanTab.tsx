import { useQuery } from '@tanstack/react-query';
import { MapPin, Pencil, Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { Spinner } from '@/components/ui/Spinner';
import { useAiEnabled } from '@/features/assistant/ai';
import { useTrip } from '@/features/trips/data';
import { addDays, formatTripDay } from '@/lib/dates';
import { AiPlanDialog } from './AiPlanDialog';
import { fillDays, itineraryQuery, type Day, type StopPosition } from './data';
import { StopDialog } from './StopDialog';

const mapLink = (place: string, destination: string) =>
  `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${place}, ${destination}` })}`;

type DayPlanProps = { label: string; day: Day; destination: string; onOpen: (index?: number) => void };

function DayPlan({ label, day, destination, onOpen }: DayPlanProps) {
  return (
    <section className="border-t border-line pt-5">
      <h3 className="font-heading text-xl font-semibold">
        {label}
        {day.title && <span className="font-normal text-muted">, {day.title}</span>}
      </h3>
      {day.stops.length > 0 && (
        <ol className="mt-3 grid gap-1">
          {day.stops.map((stop, index) => (
            <li key={index} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 py-2 sm:grid-cols-[6rem_minmax(0,1fr)_auto]">
              <p className="col-span-2 text-sm text-muted capitalize sm:col-span-1 sm:pt-0.5">{stop.time}</p>
              <div className="min-w-0">
                <p className="font-semibold break-words">{stop.place}</p>
                {stop.note && <p className="mt-0.5 max-w-prose break-words text-muted">{stop.note}</p>}
              </div>
              <div className="-mt-2.5 flex">
                <a
                  href={mapLink(stop.place, destination)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${stop.place} on the map (opens in a new tab)`}
                  className="grid size-11 place-items-center rounded-xl text-muted transition hover:bg-secondary hover:text-text"
                >
                  <MapPin size={18} aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() => onOpen(index)}
                  aria-label={`Edit ${stop.place}`}
                  className="grid size-11 place-items-center rounded-xl text-muted transition hover:bg-secondary hover:text-text"
                >
                  <Pencil size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      <button
        type="button"
        onClick={() => onOpen()}
        className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
      >
        <Plus size={18} aria-hidden="true" />
        <span>Add a stop{' '}<span className="sr-only">on {label}</span></span>
      </button>
    </section>
  );
}

export function PlanTab() {
  const trip = useTrip();
  const aiEnabled = useAiEnabled();
  const { data: itinerary, error, refetch, isFetching } = useQuery(itineraryQuery(trip.id));
  const [stop, setStop] = useState<StopPosition | null>(null);
  const [askingAI, setAskingAI] = useState(false);

  if (itinerary === undefined) {
    return error ? (
      <div className="grid justify-items-start gap-4">
        <Notice tone="danger">{error.message}</Notice>
        <Button loading={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>
    ) : (
      <p role="status" className="flex items-center gap-3 text-muted"><Spinner /> Loading your plan…</p>
    );
  }

  const days = fillDays(itinerary?.days ?? [], trip.durationDays);
  const labels = Array.from(
    { length: trip.durationDays },
    (_, index) => `Day ${index + 1}, ${formatTripDay(addDays(trip.startDate, index))}`
  );
  const hasStops = days.some((day) => day.stops.length > 0);

  return (
    <div className="max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-heading text-2xl font-semibold">Day by day</h2>
        {aiEnabled && (
          <Button variant={hasStops ? 'secondary' : 'primary'} onClick={() => setAskingAI(true)}>
            <Sparkles size={18} aria-hidden="true" />
            {hasStops ? 'Make a new plan' : 'Plan with AI'}
          </Button>
        )}
      </div>
      {!hasStops && (
        <p className="mt-2 max-w-prose text-muted">
          {aiEnabled
            ? 'Let the AI write a first version, or add your own stops below. You can change everything later.'
            : 'Add the places you want to see on each day.'}
        </p>
      )}
      <div className="mt-4 grid gap-3">
        {aiEnabled === false && <Notice>AI is not set up on this server yet, so it cannot write a plan for you.</Notice>}
        {itinerary && hasStops && itinerary.destination !== trip.destination && (
          <Notice>This plan was made for {itinerary.destination}. Your trip now goes to {trip.destination}.</Notice>
        )}
      </div>
      <div className="mt-6 grid gap-7">
        {labels.map((label, index) => (
          <DayPlan
            key={label}
            label={label}
            day={days[index]!}
            destination={trip.destination}
            onOpen={(stopIndex) => setStop({ day: index, index: stopIndex })}
          />
        ))}
      </div>
      {itinerary && itinerary.tips.length > 0 && (
        <section className="mt-8 border-t border-line pt-5">
          <h3 className="font-heading text-xl font-semibold">Good to know</h3>
          <ul className="mt-3 grid max-w-prose list-disc gap-2 pl-5 marker:text-muted">
            {itinerary.tips.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
        </section>
      )}
      {itinerary?.byAI && hasStops && (
        <p className="mt-8 text-sm text-muted">Written by AI, which can be wrong. Check places and opening times before you go.</p>
      )}
      {stop && (
        <StopDialog tripId={trip.id} days={days} dayLabels={labels} position={stop} onClose={() => setStop(null)} />
      )}
      {askingAI && <AiPlanDialog tripId={trip.id} replaces={hasStops} onClose={() => setAskingAI(false)} />}
    </div>
  );
}
