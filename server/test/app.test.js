import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { parseEnv } from '../config/env.js';
import { PASSWORD, startApi } from './helpers.js';

let api;
const webDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tripmate-web-'));
before(async () => {
  fs.writeFileSync(path.join(webDir, 'index.html'), '<h1>TripMate</h1>');
  fs.mkdirSync(path.join(webDir, 'assets'));
  fs.writeFileSync(path.join(webDir, 'assets/app-1.js'), 'go()');
  api = await startApi({ limits: { apiLimit: 10_000, loginLimit: 3, webDir } });
});
after(async () => {
  await api.stop();
  fs.rmSync(webDir, { recursive: true });
});

const goodEnv = { MONGODB_URI: 'mongodb://127.0.0.1/x', JWT_SECRET: 'x'.repeat(32) };

test('the server refuses to start with unsafe settings', () => {
  assert.equal(parseEnv(goodEnv).PORT, 5000);
  assert.throws(() => parseEnv({ ...goodEnv, JWT_SECRET: '' }), /JWT_SECRET/);
  assert.throws(() => parseEnv({ ...goodEnv, JWT_SECRET: 'tripmate_super_secret_jwt_key_2026' }), /JWT_SECRET/);
  assert.throws(() => parseEnv({ ...goodEnv, MONGODB_URI: undefined }), /MONGODB_URI/);
  assert.throws(() => parseEnv({ ...goodEnv, MONGODB_URI: 'mongodb+srv://u:<db_password>@h/x' }), /placeholder/);
});

test('an unreachable database is an error, not a silent temporary one', async () => {
  // Runs in its own process because this one is already connected.
  const script = "import('./config/db.js').then((db) => db.connectDB('mongodb://127.0.0.1:1/x', { timeoutMs: 300 }))";
  const run = promisify(execFile)(process.execPath, ['-e', script], { cwd: path.resolve(import.meta.dirname, '..') });
  await assert.rejects(run, (error) => error.code === 1 && /ECONNREFUSED/.test(error.stderr));
});

test('health reports the database without internal details', async () => {
  const res = await api.client().get('/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok', database: { connected: true } });
});

test('broken JSON and unknown addresses get clean errors', async () => {
  assert.equal((await api.client().post('/auth/login', '{bad')).status, 400);
  assert.equal((await api.client().get('/nothing-here')).status, 404);
});

test('only this website can change things from a browser', async () => {
  const user = await api.signedIn();
  const logout = async (Origin) => (await user.post('/auth/logout', {}, { Origin })).status;
  for (const other of ['https://evil.example', 'null', `${api.origin}.evil.example`]) assert.equal(await logout(other), 403);
  const read = await user.get('/trips', { Origin: 'https://evil.example' });
  assert.equal(read.headers.get('access-control-allow-origin'), null); // The browser hides the answer.
  assert.equal(await logout(api.origin), 204);
});

test('the built website is served next to the API', async () => {
  const get = async (page) => {
    const res = await fetch(api.origin + page);
    return [res.status, res.headers.get('cache-control'), await res.text(), res.headers];
  };
  for (const page of ['/', '/trips/123/plan']) {
    const [status, cache, text, headers] = await get(page);
    assert.deepEqual([status, cache, text], [200, 'no-cache', '<h1>TripMate</h1>']);
    assert.match(headers.get('content-security-policy'), /script-src 'self'/);
  }
  const [status, cache, text] = await get('/assets/app-1.js');
  assert.deepEqual([status, text], [200, 'go()']);
  assert.match(cache, /immutable/);
  assert.equal((await get('/assets/old.js'))[0], 404); // Never a page in place of a script.
  assert.equal(JSON.parse((await get('/api/nothing-here'))[2]).message, 'This address does not exist.');
  assert.ok(!(await get('/..%2f.env'))[2].includes('SECRET'));
});

test('page loads without a session never use up login attempts, wrong passwords do', async () => {
  const user = await api.signedIn();
  for (let i = 0; i < 10; i++) await api.client().get('/auth/me');
  const login = (password) => api.client().post('/auth/login', { email: user.email, password });
  assert.equal((await login(PASSWORD)).status, 200);
  for (let i = 0; i < 3; i++) assert.equal((await login('wrong-password')).status, 401);
  assert.equal((await login('wrong-password')).status, 429);
});
