import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { parseEnv } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import RateLimit from '../models/RateLimit.js';
import { createLimitStore } from '../lib/limitStore.js';
import { createMail } from '../services/mail.js';
import { PASSWORD, startApi } from './helpers.js';

const NEW_PASSWORD = 'a-new-password-2';
const sent = [];
let mailError = null;
const mail = {
  check: async () => { if (mailError) throw mailError; },
  send: async (message) => { sent.push(message); },
};

let api;
before(async () => { api = await startApi({ limits: { loginLimit: 100, resetLimit: 3, mail } }); });
after(() => api.stop());

const forgot = (email) => api.client().post('/auth/forgot-password', { email });
const lastToken = () => sent.at(-1).text.match(/http:\/\/localhost:5173\/reset-password#(\S+)/)[1];

test('the emailed link sets a new password once and signs out other devices', async () => {
  const user = await api.signedIn();
  assert.equal((await forgot(` ${user.email.toUpperCase()} `)).status, 204);
  assert.equal(sent.at(-1).to, user.email);
  assert.ok(!sent.at(-1).text.includes(user.user.name));
  const [token, browser] = [lastToken(), api.client()];

  assert.equal((await browser.post('/auth/reset-password', { token, password: 'short' })).status, 400);
  const res = await browser.post('/auth/reset-password', { token, password: NEW_PASSWORD });
  assert.deepEqual([res.status, res.body.user.email], [200, user.email]);
  assert.equal((await browser.get('/auth/me')).status, 200);
  assert.equal((await user.get('/auth/me')).status, 401);

  const login = async (password) => (await api.client().post('/auth/login', { email: user.email, password })).status;
  assert.deepEqual([await login(PASSWORD), await login(NEW_PASSWORD)], [401, 200]);
  const again = await browser.post('/auth/reset-password', { token, password: 'another-one-3' });
  assert.equal(again.status, 400);
  assert.ok(again.body.errors.token);
});

test('an unknown email gets the same answer and no mail', async () => {
  const before = sent.length;
  assert.equal((await forgot('nobody@example.com')).status, 204);
  assert.equal(sent.length, before);
});

test('when emails do not work, known and unknown emails get the same answer', async (t) => {
  t.after(() => { mailError = null; });
  const user = await api.signedIn();
  mailError = new AppError(503, 'No emails now.');
  const [known, unknown] = [await forgot(user.email), await forgot('stranger@example.com')];
  assert.equal(known.status, 503);
  assert.deepEqual([known.status, known.body], [unknown.status, unknown.body]);
});

test('a link is not a session and a session is not a link', async () => {
  const user = await api.signedIn();
  await forgot(user.email);
  const visitor = api.client();
  visitor.setCookie(`tripmate_session=${lastToken()}`);
  assert.equal((await visitor.get('/auth/me')).status, 401);
  const token = user.getCookie().split('=')[1];
  assert.equal((await visitor.post('/auth/reset-password', { token, password: NEW_PASSWORD })).status, 400);
});

test('nobody can flood an inbox', async () => {
  await RateLimit.deleteMany({});
  const before = sent.length;
  const user = await api.signedIn();
  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await forgot(user.email)).status);
  assert.deepEqual(statuses, [204, 204, 204, 429]);
  assert.equal(sent.length, before + 3);
});

test('limits are counted together by all copies of the API and end by themselves', async () => {
  const [first, second] = [createLimitStore('x'), createLimitStore('x')];
  for (const store of [first, second]) store.init({ windowMs: 60_000 });
  const hits = await Promise.all(Array.from({ length: 10 }, (_, i) => (i % 2 ? first : second).increment('someone')));
  assert.deepEqual(hits.map(({ totalHits }) => totalHits).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  await RateLimit.updateMany({}, { resetTime: new Date(0) });
  assert.equal((await second.increment('someone')).totalHits, 1);
  assert.ok(!JSON.stringify(await RateLimit.find().lean()).includes('someone'));
});

test('a live server never prints links and says when emails are not set up', async () => {
  const live = { MONGODB_URI: 'mongodb://127.0.0.1/x', JWT_SECRET: 'x'.repeat(32), NODE_ENV: 'production' };
  const gmail = { GMAIL_USER: 'app@example.com', GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop' };
  const site = { VERCEL_PROJECT_PRODUCTION_URL: 'tripmate.example' };
  const noGmail = createMail(parseEnv({ ...live, ...site }));
  assert.equal(noGmail.enabled, false);
  await assert.rejects(noGmail.check(), { status: 503 });
  assert.equal(createMail(parseEnv({ ...live, ...gmail })).enabled, false); // The address of the website is not known.
  const env = parseEnv({ ...live, ...gmail, ...site });
  assert.deepEqual([createMail(env).enabled, env.appUrl, env.GMAIL_APP_PASSWORD], [true, 'https://tripmate.example', 'abcdefghijklmnop']);
});
