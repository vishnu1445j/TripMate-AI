import { Navigate, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { PageError, PageLoading } from '@/components/ui/PageState';
import { safeNext } from './redirect';
import { useSession } from './session';

export function RequireAuth() {
  const session = useSession();
  const location = useLocation();

  if (session.isPending) return <PageLoading label="Opening your trips" />;
  if (session.isError) return <PageError error={session.error} onRetry={() => session.refetch()} />;
  if (session.data.user) return <Outlet />;

  if (session.data.endedBy === 'user') return <Navigate to="/login" replace />;
  const next = encodeURIComponent(location.pathname + location.search);
  return <Navigate to={`/login?next=${next}`} state={{ expired: session.data.endedBy === 'expiry' }} replace />;
}

/** Login and signup. Someone who is signed in goes straight on, which also handles a successful login. */
export function GuestOnly() {
  const session = useSession();
  const [params] = useSearchParams();

  if (session.isPending) return <PageLoading label="Loading" />;
  if (session.data?.user) return <Navigate to={safeNext(params.get('next'))} replace />;
  return <Outlet />;
}
