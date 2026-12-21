import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { routes } from '@/app/router';
import { mockApi, openApp } from '@/test/utils';

const user = { id: '1', name: 'Asha', email: 'asha@example.com', homeCity: '', travelStyle: 'Standard', createdAt: '2026-01-05T10:00:00Z' };

function open(replies: Parameters<typeof mockApi>[0]) {
  const calls = mockApi({ 'GET /auth/me': [200, { user }], ...replies });
  return { calls, ...openApp(routes, '/profile') };
}

test('details are saved and shown everywhere', async () => {
  const { calls } = open({ 'PATCH /auth/me': [200, { user: { ...user, name: 'Asha Patel' } }] });
  const name = await screen.findByLabelText('Your name');
  await userEvent.clear(name);
  await userEvent.type(name, 'Asha Patel');
  await userEvent.click(screen.getByRole('radio', { name: 'Premium' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save details' }));
  await screen.findByText('Saved.');
  expect(calls.at(-1)?.body).toEqual({ name: 'Asha Patel', homeCity: '', travelStyle: 'Premium' });
  screen.getByText('Asha Patel'); // The name in the navigation.
  await userEvent.type(name, '!');
  expect(screen.queryByText('Saved.')).toBeNull();
});

test('a wrong current password is shown under that field', async () => {
  const message = 'Password is incorrect.';
  let status = 400;
  open({ 'POST /auth/password': () => (status === 400 ? [400, { message, errors: { currentPassword: message } }] : [204]) });
  const current = await screen.findByLabelText<HTMLInputElement>('Current password');
  await userEvent.type(current, 'wrong');
  await userEvent.type(screen.getByLabelText('New password'), 'new-secret-1');
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
  expect(current.getAttribute('aria-describedby')).toBe((await screen.findByText(message)).id);
  status = 204;
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
  await screen.findByText(/Password changed/);
  expect(current.value).toBe('');
});

test('deleting the account needs the password and ends on the login page', async () => {
  let right = false;
  const { calls, router } = open({ 'DELETE /auth/me': () => (right ? [204] : [400, { message: 'Password is incorrect.' }]) });
  await userEvent.click(await screen.findByRole('button', { name: 'Delete account' }));
  const remove = screen.getByRole<HTMLButtonElement>('button', { name: 'Delete everything' });
  expect(remove.disabled).toBe(true);
  await userEvent.type(screen.getByLabelText('Your password'), 'secret-pass');
  await userEvent.click(remove);
  await screen.findByText('Password is incorrect.');
  right = true;
  await userEvent.click(remove);
  await screen.findByRole('heading', { name: 'Log in' });
  expect(calls.at(-1)?.body).toEqual({ password: 'secret-pass' });
  expect(router.state.location.pathname).toBe('/login');
});
