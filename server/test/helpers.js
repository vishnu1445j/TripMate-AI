import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDB } from '../config/db.js';
import { parseEnv } from '../config/env.js';

export const ORIGIN = 'http://localhost:5173';
export const PASSWORD = 'correct-horse-1';

const realFetch = globalThis.fetch;

// The clock starts on this day, so the trips in the tests are always still to come.
const realNow = Date.now;
const shift = Date.parse('2026-12-21T06:00:00Z') - realNow();
Date.now = () => realNow() + shift;

/**
 * Answers calls to other companies' servers, so tests never use the internet.
 * replies: { 'host.example': (url, init) => body | Response }. Returns the list of calls.
 */
export function mockInternet(replies = {}) {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    const url = new URL(input);
    if (url.hostname === '127.0.0.1') return realFetch(input, init);
    calls.push({ url, headers: init?.headers, body: init?.body && JSON.parse(init.body) });
    const reply = replies[url.hostname];
    if (!reply) throw new TypeError(`No internet in tests: ${url.hostname}`);
    const answer = await reply(url, init);
    return answer instanceof Response ? answer : Response.json(answer);
  };
  return calls;
}

/** Starts the real app on a free port with its own throwaway database. */
export async function startApi({ limits = { apiLimit: 10_000, loginLimit: 10_000, aiLimit: 10_000 }, env: overrides } = {}) {
  const mongo = await MongoMemoryServer.create();
  mockInternet();
  const env = parseEnv({
    NODE_ENV: 'test',
    MONGODB_URI: mongo.getUri('tripmate-test'),
    JWT_SECRET: randomBytes(32).toString('hex'),
    CLIENT_ORIGINS: ORIGIN,
    ...overrides,
  });
  await connectDB(env.MONGODB_URI);
  const server = createApp(env, limits).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}/api`;

  let userCount = 0;

  /** A separate browser: keeps its own cookie. */
  function client() {
    let cookie = '';
    const send = async (method, path, body, headers = {}) => {
      const response = await fetch(base + path, {
        method,
        headers: { 'Content-Type': 'application/json', ...(cookie && { cookie }), ...headers },
        body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      });
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) cookie = setCookie.split(';')[0];
      const text = await response.text();
      return { status: response.status, body: text ? JSON.parse(text) : null, setCookie, headers: response.headers };
    };
    return {
      get: (path, headers) => send('GET', path, undefined, headers),
      post: (path, body, headers) => send('POST', path, body, headers),
      put: (path, body) => send('PUT', path, body),
      patch: (path, body) => send('PATCH', path, body),
      delete: (path, body) => send('DELETE', path, body),
      setCookie: (value) => { cookie = value; },
      getCookie: () => cookie,
    };
  }

  async function signedIn() {
    const api = client();
    const email = `user${++userCount}@example.com`;
    const { body } = await api.post('/auth/register', { name: 'Test User', email, password: PASSWORD });
    return Object.assign(api, { user: body.user, email });
  }

  async function stop() {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await mongoose.disconnect();
    await mongo.stop();
  }

  return { client, signedIn, stop };
}

export const tripInput = (overrides) => ({
  originId: 'mumbai',
  destinationId: 'goa',
  startDate: '2027-01-10',
  endDate: '2027-01-12',
  travelers: 2,
  budget: 20000,
  ...overrides,
});

export const expenseInput = (overrides) => ({
  description: 'Lunch',
  category: 'food',
  amount: 500,
  date: '2027-01-10',
  ...overrides,
});
