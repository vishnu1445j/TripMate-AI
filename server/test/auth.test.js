import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import jwt from 'jsonwebtoken';
import { expenseInput, PASSWORD, startApi, tripInput } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(() => api.stop());

test('register signs in and never returns the password', async () => {
  const user = api.client();
  const res = await user.post('/auth/register', { name: 'Asha', email: ' Asha@Example.com ', password: PASSWORD });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.email, 'asha@example.com');
  assert.ok(res.body.user.id);
  for (const field of ['password', 'tokenVersion', '_id', '__v']) assert.ok(!(field in res.body.user), field);
  assert.match(res.setCookie, /HttpOnly/);
  assert.equal((await user.get('/auth/me')).status, 200);
});

test('register rejects bad input with the field name', async () => {
  const bad = [
    [{ name: 'A', email: 'not-an-email', password: PASSWORD }, 'email'],
    [{ name: 'A', email: 'a@example.com', password: 'short' }, 'password'],
    [{ name: '  ', email: 'a@example.com', password: PASSWORD }, 'name'],
    [{ name: 'A', email: { $gt: '' }, password: PASSWORD }, 'email'],
  ];
  for (const [input, field] of bad) {
    const res = await api.client().post('/auth/register', input);
    assert.equal(res.status, 400);
    assert.ok(res.body.errors[field], `expected an error for ${field}`);
  }
});

test('the same email cannot register twice, even at the same moment', async () => {
  const input = { name: 'A', email: 'twice@example.com', password: PASSWORD };
  const results = await Promise.all([api.client().post('/auth/register', input), api.client().post('/auth/register', input)]);
  assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
});

test('login gives the same answer for a wrong password and an unknown email', async () => {
  const user = await api.signedIn();
  const wrong = await api.client().post('/auth/login', { email: user.email, password: 'wrong-password' });
  const unknown = await api.client().post('/auth/login', { email: 'nobody@example.com', password: 'wrong-password' });
  assert.equal(wrong.status, 401);
  assert.deepEqual([unknown.status, unknown.body], [wrong.status, wrong.body]);
  assert.equal((await api.client().post('/auth/login', { email: user.email, password: PASSWORD })).status, 200);
});

test('an email alone cannot sign anyone in (old /auth/google bug)', async () => {
  const user = await api.signedIn();
  const attacker = api.client();
  assert.equal((await attacker.post('/auth/google', { email: user.email })).status, 404);
  assert.equal((await attacker.post('/auth/login', { email: user.email })).status, 400);
  assert.equal((await attacker.get('/trips')).status, 401);
});

test('every data route needs a session', async () => {
  for (const path of ['/auth/me', '/trips', '/expenses', '/reports/summary']) {
    assert.equal((await api.client().get(path)).status, 401, path);
  }
  assert.equal((await api.client().get('/research/latest')).status, 404); // old route that leaked plans
});

test('a token signed with another secret is refused', async () => {
  const user = await api.signedIn();
  const forged = api.client();
  forged.setCookie(`tripmate_session=${jwt.sign({ id: user.user.id, v: 0 }, 'tripmate_some_guessed_secret')}`);
  assert.equal((await forged.get('/auth/me')).status, 401);
});

test('logout ends the session', async () => {
  const user = await api.signedIn();
  assert.equal((await user.post('/auth/logout')).status, 204);
  assert.equal((await user.get('/auth/me')).status, 401);
});

test('profile update changes only allowed fields', async () => {
  const user = await api.signedIn();
  const res = await user.patch('/auth/me', { homeCity: 'Surat', email: 'other@example.com', tokenVersion: 9 });
  assert.equal(res.body.user.homeCity, 'Surat');
  assert.equal(res.body.user.email, user.email);
  assert.equal(res.body.user.name, 'Test User');
  assert.equal((await user.get('/auth/me')).status, 200);
});

test('changing the password signs out other devices but not this one', async () => {
  const user = await api.signedIn();
  const phone = api.client();
  await phone.post('/auth/login', { email: user.email, password: PASSWORD });

  const wrong = await user.post('/auth/password', { currentPassword: 'nope', newPassword: 'new-password-1' });
  assert.equal(wrong.status, 400);
  assert.equal((await user.post('/auth/password', { currentPassword: PASSWORD, newPassword: 'new-password-1' })).status, 204);

  assert.equal((await user.get('/auth/me')).status, 200);
  assert.equal((await phone.get('/auth/me')).status, 401);
  assert.equal((await phone.post('/auth/login', { email: user.email, password: 'new-password-1' })).status, 200);
});

test('deleting an account needs the password and removes only that user’s data', async () => {
  const [user, other] = [await api.signedIn(), await api.signedIn()];
  for (const each of [user, other]) {
    const { body } = await each.post('/trips', tripInput());
    await each.post('/expenses', expenseInput({ tripId: body.trip.id }));
  }
  const wrong = await user.delete('/auth/me', { password: 'wrong-password' });
  assert.equal(wrong.status, 400); // not 401: a typing mistake must not sign the user out
  assert.equal((await user.delete('/auth/me', { password: PASSWORD })).status, 204);
  assert.equal((await api.client().post('/auth/login', { email: user.email, password: PASSWORD })).status, 401);
  assert.equal((await other.get('/trips')).body.trips.length, 1);
  assert.equal((await other.get('/expenses')).body.expenses.length, 1);
});
