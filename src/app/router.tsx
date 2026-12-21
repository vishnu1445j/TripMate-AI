import type { ComponentType } from 'react';
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { PageLoading } from '@/components/ui/PageState';
import { GuestOnly, RequireAuth } from '@/features/auth/guards';
import { LoginPage } from '@/features/auth/LoginPage';
import { SignupPage } from '@/features/auth/SignupPage';
import { CrashPage, NotFound } from './errorPages';

/** Each old screen is downloaded only when it is opened. */
const legacy = (path: string, load: () => Promise<{ default: ComponentType }>): RouteObject => ({
  path,
  lazy: async () => ({ Component: (await load()).default }),
});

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

const appRoutes: RouteObject = {
  element: <RequireAuth />,
  children: [
    {
      element: <AppLayout />,
      children: [
        {
          // Inside the layout, so the navigation still works when one screen crashes.
          errorElement: <CrashPage />,
          lazy: legacyFrame('legacy-app'),
          children: [
            legacy('/trips', () => import('@/legacy/pages/Trips')),
            legacy('/plan', () => import('@/legacy/pages/TripPlanner')),
            legacy('/research', () => import('@/legacy/pages/TripResearch')),
            legacy('/expenses', () => import('@/legacy/pages/Expenses')),
            legacy('/reports', () => import('@/legacy/pages/Reports')),
            legacy('/compare', () => import('@/legacy/pages/BudgetCompare')),
            legacy('/ai', () => import('@/legacy/pages/AIAdvisor')),
            legacy('/destinations', () => import('@/legacy/pages/Destinations')),
            legacy('/profile', () => import('@/legacy/pages/Profile')),
          ],
        },
      ],
    },
  ],
};

const routes: RouteObject[] = [
  {
    errorElement: <CrashPage />,
    hydrateFallbackElement: <PageLoading label="Loading" />,
    children: [
      { lazy: legacyFrame(), children: [legacy('/', () => import('@/legacy/pages/LandingPage'))] },
      guestRoutes,
      appRoutes,
      redirect('/dashboard', '/trips'),
      redirect('/history', '/trips'),
      redirect('/plantrip', '/plan'),
      redirect('/settings', '/profile'),
      redirect('/analytics', '/reports'),
      ...['transport', 'hotels', 'attractions', 'itinerary', 'budget'].map((old) => redirect(`/${old}`, '/research')),
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const createRouter = () => createBrowserRouter(routes);
