import { queryOptions } from '@tanstack/react-query';
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Snowflake, Sun, type LucideIcon } from 'lucide-react';
import { api } from '@/lib/api';
import type { Trip } from './data';

export type WeatherDay = { date: string; code: number; max: number; min: number; rain: number | null };
export type Weather = {
  /** pastYear: too early for a forecast, so this is what the same dates were like in an earlier year. */
  kind: 'forecast' | 'pastYear';
  days: WeatherDay[];
  /** false when the last days of the trip are still too far away. */
  complete: boolean;
};

export const weatherQuery = (trip: Trip) =>
  queryOptions({
    // Changing the place or the dates of a trip asks again by itself.
    queryKey: ['weather', trip.id, trip.destinationPlace?.id, trip.startDate, trip.endDate],
    queryFn: async () => (await api<{ weather: Weather | null }>(`/trips/${trip.id}/weather`)).weather,
    enabled: trip.destinationPlace !== null,
    staleTime: 3_600_000,
    retry: false,
  });

/** WMO weather codes, in the few groups that matter when packing a bag. */
export function describeSky(code: number): { label: string; Icon: LucideIcon } {
  if (code <= 1) return { label: 'Sunny', Icon: Sun };
  if (code === 2) return { label: 'Some clouds', Icon: CloudSun };
  if (code === 3) return { label: 'Cloudy', Icon: Cloud };
  if (code <= 48) return { label: 'Fog', Icon: CloudFog };
  if (code <= 57) return { label: 'Light rain', Icon: CloudDrizzle };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { label: 'Snow', Icon: Snowflake };
  if (code >= 95) return { label: 'Thunderstorm', Icon: CloudLightning };
  return { label: 'Rain', Icon: CloudRain };
}
