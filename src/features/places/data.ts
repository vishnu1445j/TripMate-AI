import { queryOptions } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** A real place from the server's list. */
export type Place = {
  id: string;
  name: string;
  /** State and country, to tell places with the same name apart. */
  region: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export const MIN_LETTERS = 2;

export const placesQuery = (text: string) =>
  queryOptions({
    queryKey: ['places', text.toLowerCase()],
    queryFn: async () => (await api<{ places: Place[] }>(`/places?${new URLSearchParams({ q: text })}`)).places,
    enabled: text.length >= MIN_LETTERS,
    staleTime: Infinity,
    retry: false,
  });
