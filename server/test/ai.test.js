import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import ChatMessage from '../models/ChatMessage.js';
import { createAI } from '../services/ai.js';
import { expenseInput, mockInternet, PASSWORD, startApi, tripInput } from './helpers.js';

const GEMINI = 'generativelanguage.googleapis.com';
const KEY = 'test-key-that-must-stay-secret';

let api;
before(async () => {
  api = await startApi({
    limits: { apiLimit: 10_000, loginLimit: 10_000, aiLimit: 5 },
    env: { GEMINI_API_KEY: KEY },
  });
});
after(() => api.stop());

const answer = (text, status = 'completed') => ({
  status,
  steps: [{ type: 'thought', summary: [] }, { type: 'model_output', content: [{ type: 'text', text }] }],
});
const mockGemini = (reply) => mockInternet({ [GEMINI]: reply });
const newTrip = async (user, overrides) => (await user.post('/trips', tripInput(overrides))).body.trip;

const stop = (time, place) => ({ time, place, note: 'Nice.' });
const plan = (count) => ({
  days: Array.from({ length: count }, (_, i) => ({
    title: `Day ${i + 1}`,
    stops: [stop('evening', 'Fontainhas'), stop('morning', 'Palolem Beach')],
  })),
  tips: ['Carry sunscreen.'],
});

test('the AI plan is checked, put in order and saved', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { interests: ['Beaches'] });
  const calls = mockGemini(() => answer(JSON.stringify(plan(4))));
  const res = await user.post(`/trips/${trip.id}/itinerary`, { wish: 'No early mornings' });
  assert.equal(res.status, 200);
  const { itinerary } = res.body;
  assert.equal(itinerary.days.length, 3); // The trip has three days; the fourth is dropped.
  assert.deepEqual(itinerary.days[0].stops.map((item) => item.place), ['Palolem Beach', 'Fontainhas']);
  assert.deepEqual((await user.get(`/trips/${trip.id}/itinerary`)).body.itinerary, itinerary);

  const { body, headers } = calls.find((call) => call.url.hostname === GEMINI);
  assert.equal(headers['x-goog-api-key'], KEY);
  assert.equal(body.store, false);
  const sent = JSON.stringify(body);
  for (const part of ['Goa, India', 'Beaches', 'exactly 3 days', 'No early mornings']) assert.ok(sent.includes(part), part);
  assert.ok(!sent.includes(user.email) && !sent.includes(user.user.name), 'no personal details are sent');
});

test('a broken or short AI plan is refused and the old plan stays', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const path = `/trips/${trip.id}/itinerary`;
  const mine = (await user.put(path, { days: [{ title: 'Mine', stops: [] }] })).body.itinerary;
  for (const reply of [answer('{"days":'), answer(JSON.stringify(plan(1))), answer(JSON.stringify(plan(3)), 'incomplete')]) {
    mockGemini(() => reply);
    assert.equal((await user.post(path, {})).status, 502);
  }
  assert.deepEqual((await user.get(path)).body.itinerary, mine);
});

test('Google errors become plain messages without the key or details', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const cases = [
    [429, {}, 503, /reached its limit/],
    [400, { error: { details: [{ reason: 'API_KEY_INVALID' }] } }, 503, /key on this server is not accepted/],
    [500, { error: { message: `secret ${KEY}` } }, 502, /could not answer/],
  ];
  for (const [status, body, expected, message] of cases) {
    mockGemini(() => Response.json([body], { status }));
    const res = await user.post(`/trips/${trip.id}/messages`, { text: 'Hello' });
    assert.equal(res.status, expected);
    assert.match(res.body.message, message);
    assert.ok(!JSON.stringify(res.body).includes(KEY));
  }
  assert.deepEqual((await user.get(`/trips/${trip.id}/messages`)).body.messages, []);
});

test('the assistant gets the totals from the app and remembers the conversation', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user, { estimates: { food: 5000 } });
  await user.post('/expenses', expenseInput({ tripId: trip.id, amount: 1250.5 }));
  const calls = mockGemini(() => answer('Tamari pase ₹18,749.50 baki chhe.'));
  const path = `/trips/${trip.id}/messages`;
  const first = await user.post(path, { text: 'Ketla paisa baki chhe?' });
  assert.equal(first.status, 201);
  assert.deepEqual(first.body.messages.map((message) => message.role), ['user', 'assistant']);
  await user.post(path, { text: 'Ane food ma?' });

  const requests = calls.filter((call) => call.url.hostname === GEMINI).map((call) => call.body);
  assert.match(requests[0].system_instruction, /Left: ₹18,749\.5\n/);
  assert.match(requests[0].system_instruction, /food ₹1,250\.5 of ₹5,000 planned/);
  assert.deepEqual(requests[1].input.map((step) => step.type), ['user_input', 'model_output', 'user_input']);
  assert.equal((await user.get(path)).body.messages.length, 4);

  assert.equal((await user.delete(path)).status, 204);
  assert.deepEqual((await user.get(path)).body.messages, []);
});

test('messages are deleted with their trip and with the account', async () => {
  const user = await api.signedIn();
  const [first, second] = [await newTrip(user), await newTrip(user)];
  mockGemini(() => answer('Yes.'));
  for (const trip of [first, second]) await user.post(`/trips/${trip.id}/messages`, { text: 'Hi' });
  await user.delete(`/trips/${first.id}`);
  assert.equal(await ChatMessage.countDocuments({ trip: first.id }), 0);
  assert.equal(await ChatMessage.countDocuments({ trip: second.id }), 2);
  assert.equal((await user.delete('/auth/me', { password: PASSWORD })).status, 204);
  assert.equal(await ChatMessage.countDocuments({ trip: second.id }), 0);
});

test('one person cannot use up the AI for everyone', async () => {
  const [greedy, other] = [await api.signedIn(), await api.signedIn()];
  mockGemini(() => answer('Yes.'));
  const ask = async (user, trip) => (await user.post(`/trips/${trip.id}/messages`, { text: 'Hi' })).status;
  const trip = await newTrip(greedy);
  for (let i = 0; i < 5; i++) assert.equal(await ask(greedy, trip), 201);
  assert.equal(await ask(greedy, trip), 429);
  assert.equal(await ask(other, await newTrip(other)), 201);
  assert.deepEqual((await greedy.get('/ai')).body, { enabled: true });
});

test('without a key nothing is sent and the answer says so', async () => {
  const calls = mockInternet();
  const ai = createAI({ GEMINI_API_KEY: '', GEMINI_MODEL: 'x' });
  assert.equal(ai.enabled, false);
  await assert.rejects(ai.ask({ system: '', messages: [] }), { status: 503, message: /not set up/ });
  assert.equal(calls.length, 0);
});

test('a lost, overloaded or unusable answer is asked from the other model', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const failures = [
    () => { throw new Error('timeout'); },
    () => Response.json([{}], { status: 503 }),
    () => Response.json([{}], { status: 429 }),
    () => answer('Half', 'incomplete'),
  ];
  for (const failure of failures) {
    const calls = mockGemini((url, { body }) => (JSON.parse(body).model === 'gemini-helium' ? failure() : answer('Yes.')));
    assert.equal((await user.post(`/trips/${trip.id}/messages`, { text: 'Hi' })).status, 201);
    const models = calls.filter((call) => call.url.hostname === GEMINI).map((call) => call.body.model);
    assert.deepEqual(models, ['gemini-helium', 'gemini-3.1-flash-lite']);
  }
});

test('a slow model gets help, the first answer wins and the other call is stopped', async () => {
  const ai = createAI({ GEMINI_API_KEY: KEY, GEMINI_MODEL: 'slow', GEMINI_BACKUP_MODELS: ['quick'] });
  let stopped = false;
  const never = (signal) =>
    new Promise((_, reject) => signal.addEventListener('abort', () => { stopped = true; reject(signal.reason); }));
  const asked = [];
  mockGemini((url, { body, signal }) => {
    const { model } = JSON.parse(body);
    asked.push(model);
    return model === 'slow' ? never(signal) : answer('Yes.');
  });
  assert.equal(await ai.ask({ system: '', messages: [], patienceMs: 20 }), 'Yes.');
  assert.deepEqual(asked, ['slow', 'quick']);
  assert.equal(stopped, true);
});

test('a refused key is not tried again', async () => {
  const ai = createAI({ GEMINI_API_KEY: KEY, GEMINI_MODEL: 'a', GEMINI_BACKUP_MODELS: ['b'] });
  const calls = mockGemini(() => Response.json([{}], { status: 403 }));
  await assert.rejects(ai.ask({ system: '', messages: [] }), { message: /not accepted/ });
  assert.equal(calls.length, 1);
});
