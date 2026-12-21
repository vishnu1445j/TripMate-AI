import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { api } from '@/lib/api';
import { mockApi, openApp } from '@/test/utils';
import { GuestOnly, RequireAuth } from './guards';
import { LoginPage } from './LoginPage';
import { safeNext } from './redirect';
import { useSignOut } from './session';
import { SignupPage } from './SignupPage';

const user = { id: '1', name: 'Asha', email: 'asha@example.com' };
function Trips() {
  const signOut = useSignOut();
  return <button onClick={() => signOut.mutate()}>Leave</button>;
}

function open(path: string) {
  const guest = [
    { path: '/login', element: <LoginPage /> },
    { path: '/signup', element: <SignupPage /> },
  ];
  const app = [
    { path: '/trips', element: <Trips /> },
    { path: '/reports', element: <p>Reports page</p> },
  ];
  return openApp([{ element: <GuestOnly />, children: guest }, { element: <RequireAuth />, children: app }], path);
}

test('login sends the user on to the page they asked for', async () => {
  const calls = mockApi({ 'GET /auth/me': [401], 'POST /auth/login': [200, { user }] });
  const { router } = open('/reports');
  await userEvent.type(await screen.findByLabelText('Email'), ' asha@example.com ');
  await userEvent.type(screen.getByLabelText('Password'), 'secret-pass');
  expect(screen.queryByText(/expired/)).toBeNull(); // a first visit is not an expired session
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
  await screen.findByText('Reports page');
  expect(router.state.location.pathname).toBe('/reports');
  expect(calls.at(-1)?.body).toEqual({ email: 'asha@example.com', password: 'secret-pass' });
});

test('a wrong password keeps what was typed and says why', async () => {
  mockApi({ 'GET /auth/me': [401], 'POST /auth/login': [401, { message: 'Email or password is incorrect.' }] });
  open('/login');
  await userEvent.type(await screen.findByLabelText('Email'), 'asha@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'wrong{Enter}');
  expect((await screen.findByRole('alert')).textContent).toBe('Email or password is incorrect.');
  expect(screen.getByLabelText<HTMLInputElement>('Email').value).toBe('asha@example.com');
});

test('signup checks the fields before sending and focuses the first wrong one', async () => {
  const calls = mockApi({ 'GET /auth/me': [401] });
  open('/signup');
  await userEvent.type(await screen.findByLabelText('Your name'), 'Asha');
  await userEvent.type(screen.getByLabelText('Email'), 'asha');
  await userEvent.type(screen.getByLabelText('Password'), 'short');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
  await screen.findByText('Use at least 8 characters.');
  const email = screen.getByLabelText('Email');
  expect(document.activeElement).toBe(email);
  expect(email.getAttribute('aria-invalid')).toBe('true');
  expect(calls.map((call) => call.key)).toEqual(['GET /auth/me']);
});

test('a server error about a field appears under that field', async () => {
  const message = 'An account with this email already exists.';
  mockApi({ 'GET /auth/me': [401], 'POST /auth/register': [409, { message, errors: { email: message } }] });
  open('/signup');
  await userEvent.type(await screen.findByLabelText('Your name'), 'Asha');
  await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'secret-pass{Enter}');
  const note = await screen.findByText(message);
  expect(screen.getByLabelText('Email').getAttribute('aria-describedby')).toBe(note.id);
});

test('when the server is down the app offers a retry, not the login page', async () => {
  let online = false;
  mockApi({
    'GET /auth/me': () => {
      if (!online) throw new TypeError('offline');
      return [200, { user }];
    },
  });
  open('/trips');
  const retry = await screen.findByRole('button', { name: 'Try again' }, { timeout: 4000 });
  online = true;
  await userEvent.click(retry);
  await screen.findByRole('button', { name: 'Leave' });
});

test('signing out opens a plain login page', async () => {
  mockApi({ 'GET /auth/me': [200, { user }], 'POST /auth/logout': [204] });
  const { router } = open('/trips');
  await userEvent.click(await screen.findByRole('button', { name: 'Leave' }));
  await screen.findByRole('heading', { name: 'Log in' });
  expect(router.state.location.search).toBe('');
  expect(screen.queryByText(/expired/)).toBeNull();
});

test('an expired session clears saved data and explains itself', async () => {
  mockApi({ 'GET /auth/me': [200, { user }], 'GET /trips': [401] });
  const { router, client } = open('/trips');
  await screen.findByRole('button', { name: 'Leave' });
  client.setQueryData(['secret'], 'data of the last user');
  await client.fetchQuery({ queryKey: ['trips'], queryFn: () => api('/trips') }).catch(() => {});
  await screen.findByText(/session has expired/);
  expect(router.state.location.search).toBe('?next=%2Ftrips');
  expect(client.getQueryData(['secret'])).toBeUndefined();
});

test('?next= can only open pages of this app', () => {
  expect(safeNext('/reports?months=3')).toBe('/reports?months=3');
  for (const bad of [null, '', 'https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)']) {
    expect(safeNext(bad)).toBe('/trips');
  }
});
