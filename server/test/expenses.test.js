import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { expenseInput, startApi, tripInput } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(() => api.stop());

const newTrip = async (user) => (await user.post('/trips', tripInput())).body.trip;
const spentOn = async (user, trip) => (await user.get(`/trips/${trip.id}`)).body.trip;

test('an expense keeps its description and has an id', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  const res = await user.post('/expenses', expenseInput({ tripId: trip.id, description: ' Fish thali ' }));
  assert.equal(res.status, 201);
  assert.ok(res.body.expense.id);
  assert.equal(res.body.expense.description, 'Fish thali');
  assert.equal(res.body.expense.tripId, trip.id);
  assert.equal(res.body.expense.paymentMethod, 'upi');
  assert.deepEqual((await user.get('/expenses')).body.expenses, [res.body.expense]);
});

test('bad expenses are refused with the field name', async () => {
  const user = await api.signedIn();
  const bad = [
    [{ amount: 'abc' }, 'amount'],
    [{ amount: 0 }, 'amount'],
    [{ amount: -5 }, 'amount'],
    [{ amount: 0.001 }, 'amount'],
    [{ date: 'not a date' }, 'date'],
    [{ category: 'Hotel' }, 'category'],
    [{ description: '' }, 'description'],
    [{ tripId: 't3' }, 'tripId'],
  ];
  for (const [overrides, field] of bad) {
    const res = await user.post('/expenses', expenseInput(overrides));
    assert.equal(res.status, 400, JSON.stringify(overrides));
    assert.ok(res.body.errors[field], `expected an error for ${field}`);
  }
});

test('ten expenses at the same time all count', async () => {
  const user = await api.signedIn();
  const trip = await newTrip(user);
  await Promise.all(Array.from({ length: 10 }, () => user.post('/expenses', expenseInput({ tripId: trip.id, amount: 100 }))));
  assert.equal((await spentOn(user, trip)).spent, 1000);
});

test('totals follow every change: edit, category, move, delete', async () => {
  const user = await api.signedIn();
  const [first, second] = [await newTrip(user), await newTrip(user)];
  const { expense } = (await user.post('/expenses', expenseInput({ tripId: first.id, amount: 0.1 }))).body;
  await user.post('/expenses', expenseInput({ tripId: first.id, amount: 0.2 }));
  assert.equal((await spentOn(user, first)).spent, 0.3);

  await user.patch(`/expenses/${expense.id}`, { amount: 700, category: 'shopping' });
  let trip = await spentOn(user, first);
  assert.equal(trip.spentByCategory.shopping, 700);
  assert.equal(trip.spentByCategory.food, 0.2);
  assert.equal(trip.remaining, 19299.8);

  await user.patch(`/expenses/${expense.id}`, { tripId: second.id });
  assert.equal((await spentOn(user, first)).spent, 0.2);
  assert.equal((await spentOn(user, second)).spent, 700);

  assert.equal((await user.delete(`/expenses/${expense.id}`)).status, 204);
  assert.equal((await spentOn(user, second)).spent, 0);
  assert.equal((await user.delete(`/expenses/${expense.id}`)).status, 404);
});

test('nobody can touch another user’s expenses or add to their trip', async () => {
  const [owner, other] = [await api.signedIn(), await api.signedIn()];
  const trip = await newTrip(owner);
  const { expense } = (await owner.post('/expenses', expenseInput({ tripId: trip.id }))).body;
  const mine = (await other.post('/expenses', expenseInput())).body.expense;

  assert.equal((await other.post('/expenses', expenseInput({ tripId: trip.id }))).status, 404);
  assert.equal((await other.patch(`/expenses/${mine.id}`, { tripId: trip.id })).status, 404);
  assert.equal((await other.patch(`/expenses/${expense.id}`, { amount: 1 })).status, 404);
  assert.equal((await other.delete(`/expenses/${expense.id}`)).status, 404);
  assert.deepEqual((await other.get(`/expenses?tripId=${trip.id}`)).body.expenses, []);
  assert.equal((await spentOn(owner, trip)).spent, 500);
});

test('the report adds up real expenses and shows empty months as 0', async () => {
  const user = await api.signedIn();
  const empty = (await user.get('/reports/summary')).body.summary;
  assert.equal(empty.totalSpent, 0);
  assert.deepEqual(empty.byMonth.map((row) => row.total), [0, 0, 0, 0, 0, 0]);

  const other = await api.signedIn();
  await other.post('/expenses', expenseInput({ amount: 9999, date: '2099-03-01' }));
  await user.post('/expenses', expenseInput({ amount: 100, date: '2099-03-05' }));
  await user.post('/expenses', expenseInput({ amount: 50, date: '2099-01-31', category: 'misc' }));

  const { summary } = (await user.get('/reports/summary?months=4')).body;
  assert.deepEqual(summary.byMonth, [
    { month: '2098-12', total: 0 },
    { month: '2099-01', total: 50 },
    { month: '2099-02', total: 0 },
    { month: '2099-03', total: 100 },
  ]);
  assert.equal(summary.totalSpent, 150);
  assert.equal(summary.expenseCount, 2);
  assert.equal(summary.byCategory.misc, 50);
  assert.equal((await user.get('/reports/summary?months=abc')).status, 400);
});
