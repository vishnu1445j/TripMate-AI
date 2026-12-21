import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AI_TIMEOUT_MS } from './ai';

export type Message = { id: string; role: 'user' | 'assistant'; text: string };
type Messages = { messages: Message[] };

export const messagesQuery = (tripId: string) =>
  queryOptions({
    queryKey: ['messages', tripId],
    queryFn: async () => (await api<Messages>(`/trips/${tripId}/messages`)).messages,
  });

/** The server answers with both new messages: the question and the reply. */
export function useAsk(tripId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (text: string) =>
      api<Messages>(`/trips/${tripId}/messages`, { method: 'POST', body: { text }, timeoutMs: AI_TIMEOUT_MS }),
    onSuccess: ({ messages }) =>
      client.setQueryData(messagesQuery(tripId).queryKey, (before) => [...(before ?? []), ...messages]),
  });
}

export function useClearMessages(tripId: string, onDone: () => void) {
  const client = useQueryClient();
  return useMutation<unknown, Error, void>({
    mutationFn: () => api(`/trips/${tripId}/messages`, { method: 'DELETE' }),
    onSuccess: () => {
      client.setQueryData(messagesQuery(tripId).queryKey, []);
      onDone();
    },
  });
}
