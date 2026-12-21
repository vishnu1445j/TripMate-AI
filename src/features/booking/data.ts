import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import type { Trip } from '@/features/trips/data';
import { api } from '@/lib/api';

export type Way = 'going' | 'back';
type Stop = { name: string; /** From the city itself. */ km: number };
export type Route = { from: Stop; to: Stop; url: string };
/** What a ticket usually costs for one person, worked out from the distance. */
export type Estimate = { low: number; high: number };
export type Journey = {
  way: Way;
  from: string;
  to: string;
  date: string;
  /** null when there is no stop near one of the cities. */
  bus: (Route & { estimate: Estimate }) | null;
  train: (Route & { estimate: (Estimate & { name: string })[] }) | null;
  flight: Route | null;
};
type Booking = {
  journeys: Journey[];
  stay: { checkIn: string; checkOut: string; url: string };
  /** Whether this server can show flight and hotel prices itself. */
  prices: boolean;
  /** Whether it can list trains with their fares. */
  trains: boolean;
};

export type Train = {
  number: string;
  name: string;
  /** Station names. */
  from: string;
  to: string;
  /** "2026-12-26 22:20" */
  departs: string;
  arrives: string;
  minutes: number;
  /** For one person, cheapest class first. */
  fares: { name: string; price: number }[];
  url: string;
};

export type Flight = {
  token: string;
  /** For everyone together. */
  price: number;
  minutes: number;
  airlines: string[];
  numbers: string[];
  /** "2026-12-26 22:20", local time at each airport. */
  departs: string;
  arrives: string;
  from: string;
  to: string;
  via: string[];
};
export type Hotel = {
  token: string;
  name: string;
  stars: number | null;
  rating: number | null;
  reviews: number | null;
  image: string | null;
  perNight: number;
  total: number | null;
};
/** Either a link, or a form that Google needs to open the chosen flight at the airline. */
export type Seller = {
  name: string;
  price: number | null;
  detail?: string | null;
  url?: string;
  form?: { url: string; fields: Record<string, string> };
};
type Checked = { people: number; checkedAt: string };

const PRICE_TIMEOUT_MS = 30_000;
const FRESH_MS = 30 * 60_000;

// Another city, date or number of people is another search.
const keyOf = (trip: Trip) => [
  trip.id,
  trip.originPlace?.id,
  trip.destinationPlace?.id,
  trip.startDate,
  trip.endDate,
  trip.travelers,
];

export const useBooking = (trip: Trip) =>
  useQuery({
    queryKey: ['booking', ...keyOf(trip)],
    queryFn: () => api<Booking>(`/trips/${trip.id}/booking`),
    staleTime: Infinity,
  });

/** The server has a limited number of price checks, so nothing is asked twice. */
const priceQuery = <T>(trip: Trip, path: string): UseQueryOptions<T> => ({
  queryKey: ['prices', ...keyOf(trip), path],
  queryFn: () => api<T>(`/trips/${trip.id}/${path}`, { timeoutMs: PRICE_TIMEOUT_MS }),
  staleTime: FRESH_MS,
  retry: false,
  refetchOnWindowFocus: false,
});

export const flightsQuery = (trip: Trip, way: Way) =>
  priceQuery<Checked & { flights: Flight[] }>(trip, `flights?way=${way}`);
export const trainsQuery = (trip: Trip, way: Way) =>
  priceQuery<{ trains: Train[]; checkedAt: string }>(trip, `trains?way=${way}`);
export const hotelsQuery = (trip: Trip) => priceQuery<Checked & { hotels: Hotel[] }>(trip, 'hotels');

type Sellers = { sellers: Seller[] };
export const flightSellersQuery = (trip: Trip, way: Way, token: string) =>
  priceQuery<Sellers>(trip, `flights/sellers?${new URLSearchParams({ way, token })}`);
export const hotelSellersQuery = (trip: Trip, token: string) =>
  priceQuery<Sellers>(trip, `hotels/sellers?${new URLSearchParams({ token })}`);
