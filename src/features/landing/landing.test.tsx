import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { routes } from '@/app/router';
import { mockApi, openApp } from '@/test/utils';
import { BUDGET, EXPENSES, SPENT_BEFORE } from './sample';

const href = (name: string) => screen.getByRole('link', { name }).getAttribute('href');

test('visitors can sign up, also for one city, even when the server is down', async () => {
  mockApi({});
  openApp(routes, '/');
  await screen.findByRole('heading', { level: 1 });
  expect(href('Create free account')).toBe('/signup');
  expect(new URLSearchParams(href('Goa')!.split('?')[1]).get('next')).toBe('/trips/new?destination=Goa');
});

test('someone who is signed in goes to their trips', async () => {
  mockApi({ 'GET /auth/me': [200, { user: { id: '1', name: 'Asha' } }] });
  openApp(routes, '/');
  await screen.findByRole('link', { name: 'Open my trips' });
  expect(screen.queryByRole('link', { name: 'Log in' })).toBeNull();
});

test('the example trip has the same numbers in both places', () => {
  const spent = EXPENSES.reduce((sum, { amount }) => sum + amount, SPENT_BEFORE);
  expect([spent, BUDGET - spent]).toEqual([11550, 8450]);
});
