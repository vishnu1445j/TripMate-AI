// Old screens running inside the new app. Each one is deleted when its new version is ready.
import { useCallback, useMemo } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Outlet } from 'react-router-dom';
import { setSession, useSession, useSignOut } from '@/features/auth/session';
import { AppProvider } from './context/AppContext';
import Toast from './components/Toast';
import './layer.css';

export default function LegacyScreens({ className = '' }) {
  const client = useQueryClient();
  const user = useSession().data?.user ?? null;
  const { mutate: signOut } = useSignOut();

  const onUserChange = useCallback(
    (next) => setSession(client, next ? { user: next } : { user: null, endedBy: 'user' }),
    [client]
  );
  const onSessionExpired = useCallback(() => setSession(client, { user: null, endedBy: 'expiry' }), [client]);
  const session = useMemo(
    () => ({ user, onUserChange, onSignOut: () => signOut(), onSessionExpired }),
    [user, onUserChange, signOut, onSessionExpired]
  );

  return (
    <div className={`legacy ${className}`}>
      <AppProvider key={user?.id ?? 'guest'} session={session}>
        <Outlet />
        <Toast />
      </AppProvider>
    </div>
  );
}
