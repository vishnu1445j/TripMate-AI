import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sessionQuery, setSession, type User } from '@/features/auth/session';
import { api } from '@/lib/api';

type Details = Pick<User, 'name' | 'homeCity' | 'travelStyle'>;

export function useUpdateDetails() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Details) => api<{ user: User }>('/auth/me', { method: 'PATCH', body: input }),
    onSuccess: ({ user }) => client.setQueryData(sessionQuery.queryKey, { user }),
  });
}

export const useChangePassword = () =>
  useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      api<null>('/auth/password', { method: 'POST', body: input }),
  });

export function useDeleteAccount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { password: string }) => api<null>('/auth/me', { method: 'DELETE', body: input }),
    onSuccess: () => setSession(client, { user: null, endedBy: 'user' }),
  });
}
