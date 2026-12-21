import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { sessionQuery, setSession } from '@/features/auth/session';
import { ApiError } from '@/lib/api';

const isRefusal = (error: Error) => error instanceof ApiError && error.status >= 400 && error.status < 500;

export function createQueryClient(): QueryClient {
  // Any 401 while someone is signed in means the session ran out, whichever request noticed it.
  const onError = (error: Error) => {
    const signedIn = client.getQueryData(sessionQuery.queryKey)?.user;
    if (signedIn && error instanceof ApiError && error.status === 401) {
      setSession(client, { user: null, endedBy: 'expiry' });
    }
  };

  const client: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Trying again helps when the server is waking up, not when it said no.
        retry: (count, error) => count < 2 && !isRefusal(error),
      },
    },
  });
  return client;
}
