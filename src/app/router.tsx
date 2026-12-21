import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { PageLoading } from '@/components/ui/PageState';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { CrashPage, NotFound } from './errorPages';
import { Root } from './Root';

/** Every page is its own download, fetched when it is opened. */
const page = (path: string | undefined, load: () => Promise<ComponentType>, children?: RouteObject[]): RouteObject => {
  const lazy = async () => ({ Component: await load() });
  return path === undefined ? { index: true, lazy } : { path, lazy, children };
};

const redirect = (path: string, to: string): RouteObject => ({ path, element: <Navigate to={to} replace /> });

const guestRoutes: RouteObject = {
  element: <GuestOnly />,
  children: [
    {
      element: <AuthLayout />,
      children: [
        page('/login', async () => (await import('@/features/auth/LoginPage')).LoginPage),
        page('/signup', async () => (await import('@/features/auth/SignupPage')).SignupPage),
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
  page('/reports', async () => (await import('@/features/reports/ReportsPage')).ReportsPage),
];

const appRoutes: RouteObject = {
  element: <RequireAuth />,
  children: [
    {
      // Holds the expense form too, so visitors of the landing page never download it.
      lazy: async () => ({ Component: (await import('@/components/layout/AppLayout')).AppLayout }),
      children: [
        {
          // Inside the layout, so the navigation still works when one screen crashes.
          errorElement: <CrashPage />,
          lazy: async () => ({ Component: (await import('@/features/trips/TravelData')).TravelData }),
          children: travelRoutes,
        },
        {
          errorElement: <CrashPage />,
          children: [page('/profile', async () => (await import('@/features/profile/ProfilePage')).ProfilePage)],
        },
      ],
    },
  ],
};

export const routes: RouteObject[] = [
  {
    element: <Root />,
    errorElement: <CrashPage />,
    hydrateFallbackElement: <PageLoading label="Loading" />,
    children: [
      page('/', async () => (await import('@/features/landing/LandingPage')).LandingPage),
      guestRoutes,
      {
        // Also for someone who is still signed in on this device.
        element: <AuthLayout />,
        children: [
          page('/forgot-password', async () => (await import('@/features/auth/ForgotPasswordPage')).ForgotPasswordPage),
          page('/reset-password', async () => (await import('@/features/auth/ResetPasswordPage')).ResetPasswordPage),
        ],
      },
      appRoutes,
      redirect('/dashboard', '/trips'),
      redirect('/history', '/trips'),
      redirect('/plantrip', '/trips/new'),
      redirect('/plan', '/trips/new'),
      redirect('/destinations', '/trips/new'),
      redirect('/compare', '/trips'),
      redirect('/settings', '/profile'),
      redirect('/analytics', '/reports'),
      ...['research', 'ai', 'transport', 'hotels', 'attractions', 'itinerary', 'budget'].map((old) => redirect(`/${old}`, '/trips')),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
