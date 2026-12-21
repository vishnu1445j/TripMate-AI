import { queryOptions, useQuery } from '@tanstack/react-query';
import { useOutletContext } from 'react-router-dom';
import type { Category } from '@/features/expenses/categories';
import type { Place } from '@/features/places/data';
import { api } from '@/lib/api';
import { useChange } from '@/lib/useChange';

export const TRAVEL_STYLES = ['Budget', 'Standard', 'Premium'] as const;
export type Amounts = Record<Category, number>;

type TripBasics = {
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  travelStyle: (typeof TRAVEL_STYLES)[number];
  interests: string[];
};

/** Cities are chosen from the list, so the server gets ids and never a mistyped name. */
export type TripInput = TripBasics & { origin: Place; destination: Place };

export type Trip = TripBasics & {
  id: string;
  origin: string;
  destination: string;
  /** null on trips saved before cities came from a list. */
  originPlace: Place | null;
  destinationPlace: Place | null;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  /** What the user plans to spend, by category. */
  estimates: Amounts;
  estimatedTotal: number;
  /** Always added up by the server from the expenses. */
  spent: number;
  spentByCategory: Amounts;
  remaining: number;
  durationDays: number;
};

export const tripsQuery = queryOptions({
  queryKey: ['trips'],
  queryFn: async () => (await api<{ trips: Trip[] }>('/trips')).trips,
});

/** Latest start date first. Pages inside TravelData only render once this has loaded. */
export const useTrips = () => useQuery(tripsQuery).data ?? [];

/** The trip that is open. For the tabs inside TripPage. */
export const useTrip = () => useOutletContext<Trip>();

type Saved = { trip: Trip };

type TripChanges = Partial<TripInput & Pick<Trip, 'status' | 'estimates'>>;

const toBody = ({ origin, destination, ...rest }: TripChanges) => ({
  ...rest,
  originId: origin?.id,
  destinationId: destination?.id,
});

export const useCreateTrip = (onDone: (trip: Trip) => void) =>
  useChange(
    (input: TripInput) => api<Saved>('/trips', { method: 'POST', body: toBody(input) }),
    ({ trip }) => onDone(trip)
  );

export const useUpdateTrip = (id: string, onDone?: () => void) =>
  useChange((changes: TripChanges) => api<Saved>(`/trips/${id}`, { method: 'PATCH', body: toBody(changes) }), onDone);

export const useDeleteTrip = (id: string, onDone: () => void) =>
  useChange<void, unknown>(() => api(`/trips/${id}`, { method: 'DELETE' }), onDone);
