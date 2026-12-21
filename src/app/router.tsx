import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { PageLoading } from '@/components/ui/PageState';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';
import { TravelData } from '@/features/trips/TravelData';
import { CrashPage, NotFound } from './errorPages';

/** Every page after login is its own download, fetched when it is opened. */
const page = (path: string | undefined, load: () => Promise<ComponentType>, children?: RouteObject[]): RouteObject => {
  const lazy = async () => ({ Component: await load() });
  return path === undefined ? { index: true, lazy } : { path, lazy, children };
};

const legacy = (path: string, load: () => Promise<{ default: ComponentType }>) =>
  page(path, async () => (await load()).default);

const legacyFrame = (className?: string) => async () => {
  const { default: LegacyScreens } = await import('@/legacy/LegacyScreens');
  return { Component: () => <LegacyScreens className={className} /> };
};

const redirect = (path: string, to: string): RouteObject => ({ path, element: <Navigate to={to} replace /> });

const guestRoutes: RouteObject = {
  element: <GuestOnly />,
  children: [
    {
      element: <AuthLayout />,
      children: [
        { path: '/login', element: <LoginPage /> },
        { path: '/signup', element: <SignupPage /> },
      ],
    },
  ],
};

const travelRoutes: RouteObject[] = [
  page('/trips', async () => (await import('@/features/trips/TripsPage')).TripsPage),
  page('/trips/new', async () => (await import('@/features/trips/NewTripPage')).NewTripPage),
  page('/trips/:tripId', async () => (await import('@/features/trips/TripPage')).TripPage, [
    page(undefined, async () => (await import('@/features/trips/OverviewTab')).OverviewTab),
    page('plan', async () => (await import('@/features/itinerary/PlanTab')).PlanTab),
    page('book', async () => (await import('@/features/booking/BookTab')).BookTab),
    page('budget', async () => (await import('@/features/trips/BudgetTab')).BudgetTab),
    page('expenses', async () => (await import('@/features/trips/ExpensesTab')).ExpensesTab),
    page('assistant', async () => (await import('@/features/assistant/AssistantTab')).AssistantTab),
    page('edit', async () => (await import('@/features/trips/EditTripTab')).EditTripTab),
  ]),
  page('/expenses', async () => (await import('@/features/expenses/ExpensesPage')).ExpensesPage),
];

const appRoutes: RouteObject = {
  element: <RequireAuth />,
  children: [
    {
      element: <AppLayout />,
      children: [
        {
          // Inside the layout, so the navigation still works when one screen crashes.
          errorElement: <CrashPage />,
          element: <TravelData />,
          children: travelRoutes,
        },
        {
          errorElement: <CrashPage />,
          lazy: legacyFrame('legacy-app'),
          children: [
            legacy('/reports', () => import('@/legacy/pages/Reports')),
            legacy('/destinations', () => import('@/legacy/pages/Destinations')),
            legacy('/profile', () => import('@/legacy/pages/Profile')),
          ],
        },
      ],
    },
  ],
};

export const routes: RouteObject[] = [
  {
    errorElement: <CrashPage />,
    hydrateFallbackElement: <PageLoading label="Loading" />,
    children: [
      { lazy: legacyFrame(), children: [legacy('/', () => import('@/legacy/pages/LandingPage'))] },
      guestRoutes,
      appRoutes,
      redirect('/dashboard', '/trips'),
      redirect('/history', '/trips'),
      redirect('/plantrip', '/trips/new'),
      redirect('/plan', '/trips/new'),
      redirect('/compare', '/trips'),
      redirect('/settings', '/profile'),
      redirect('/analytics', '/reports'),
      ...['research', 'ai', 'transport', 'hotels', 'attractions', 'itinerary', 'budget'].map((old) => redirect(`/${old}`, '/trips')),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
