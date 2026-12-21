import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/** The AI thinks for longer than other requests take. */
export const AI_TIMEOUT_MS = 90_000;

/** Whether the server has an AI key. undefined while loading. */
export const useAiEnabled = () =>
  useQuery({
    queryKey: ['ai'],
    queryFn: async () => (await api<{ enabled: boolean }>('/ai')).enabled,
    staleTime: Infinity,
  }).data;
