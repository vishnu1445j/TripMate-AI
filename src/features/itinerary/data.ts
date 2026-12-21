import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { AI_TIMEOUT_MS } from '@/features/assistant/ai';
import { api } from '@/lib/api';

export const DAY_PARTS = ['morning', 'afternoon', 'evening'] as const;
export type Stop = { time: (typeof DAY_PARTS)[number]; place: string; note: string };
export type Day = { title: string; stops: Stop[] };
export type Itinerary = {
  /** Where the plan was made for. The trip can be changed to another place later. */
  destination: string;
  byAI: boolean;
  /** The first item is the first day of the trip, whatever its date is. */
  days: Day[];
  tips: string[];
};
type Saved = { itinerary: Itinerary };

export const itineraryQuery = (tripId: string) =>
  queryOptions({
    queryKey: ['itinerary', tripId],
    queryFn: async () => (await api<{ itinerary: Itinerary | null }>(`/trips/${tripId}/itinerary`)).itinerary,
  });

function useItineraryChange<Input>(tripId: string, change: (input: Input) => Promise<Saved>, onDone: () => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: ({ itinerary }) => {
      client.setQueryData(itineraryQuery(tripId).queryKey, itinerary);
      onDone();
    },
  });
}

export const useSaveDays = (tripId: string, onDone: () => void) =>
  useItineraryChange(
    tripId,
    (days: Day[]) => api<Saved>(`/trips/${tripId}/itinerary`, { method: 'PUT', body: { days } }),
    onDone
  );

export const useWritePlan = (tripId: string, onDone: () => void) =>
  useItineraryChange(
    tripId,
    (wish: string) =>
      api<Saved>(`/trips/${tripId}/itinerary`, { method: 'POST', body: { wish }, timeoutMs: AI_TIMEOUT_MS }),
    onDone
  );

/** One entry for every day of the trip. Days past the end are kept, in case the trip gets longer again. */
export const fillDays = (days: Day[], count: number): Day[] => [
  ...days,
  ...Array.from({ length: Math.max(0, count - days.length) }, () => ({ title: '', stops: [] })),
];

export type StopPosition = { day: number; index?: number };

/** Puts a stop on a day. With an index it replaces that stop, also when it moves to another day. */
export function placeStop(days: Day[], from: StopPosition, stop: Stop, toDay: number): Day[] {
  const without = from.index === undefined ? days : removeStop(days, from);
  return without.map((day, i) => {
    if (i !== toDay) return day;
    const stops = [...day.stops];
    stops.splice(toDay === from.day ? (from.index ?? stops.length) : stops.length, 0, stop);
    return { ...day, stops };
  });
}

export const removeStop = (days: Day[], { day, index }: StopPosition): Day[] =>
  days.map((item, i) => (i === day ? { ...item, stops: item.stops.filter((_, j) => j !== index) } : item));
