import { queryOptions, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  homeCity: string;
  travelStyle: 'Budget' | 'Standard' | 'Premium';
  createdAt: string;
};

/** endedBy tells the login page why there is no user. */
export type Session = { user: User | null; endedBy?: 'user' | 'expiry' };

export const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: async (): Promise<Session> => {
    try {
      return await api<{ user: User }>('/auth/me');
    } catch (error) {
      // Not signed in is a normal answer. Anything else (server down) must stay an error.
      if (error instanceof ApiError && error.status === 401) return { user: null };
      throw error;
    }
  },
  staleTime: Infinity,
  gcTime: Infinity,
  retry: 1,
});

export const useSession = () => useQuery(sessionQuery);

/** Drops everything that belonged to the last user, so the next one can never see it. */
export function setSession(client: QueryClient, session: Session) {
  client.removeQueries({ predicate: (query) => query.queryKey[0] !== 'session' });
  client.setQueryData(sessionQuery.queryKey, session);
}

type Credentials = { email: string; password: string };

function useStartSession<Input>(path: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Input) => api<{ user: User }>(path, { method: 'POST', body: input }),
    onSuccess: ({ user }) => setSession(client, { user }),
  });
}

export const useLogin = () => useStartSession<Credentials>('/auth/login');
export const useSignup = () => useStartSession<Credentials & { name: string }>('/auth/register');

export const useResetPassword = () => useStartSession<{ token: string; password: string }>('/auth/reset-password');

export const useForgotPassword = () =>
  useMutation({ mutationFn: (input: { email: string }) => api('/auth/forgot-password', { method: 'POST', body: input }) });

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => api<null>('/auth/logout', { method: 'POST' }),
    onSuccess: () => setSession(client, { user: null, endedBy: 'user' }),
  });
}
