import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import { CATEGORIES } from '../lib/constants.js';
import { countDays } from '../lib/dates.js';
import { badRequest, notFound } from '../lib/errors.js';
import { roundMoney } from '../lib/money.js';
import { findTripProblems } from '../schemas/trips.js';

const emptyCategories = () => Object.fromEntries(CATEGORIES.map((key) => [key, 0]));

/** Adds up expenses per trip and category in one query. */
async function sumExpenses(match) {
  const rows = await Expense.aggregate([
    { $match: match },
    { $group: { _id: { trip: '$trip', category: '$category' }, total: { $sum: '$amount' } } },
  ]);
  const byTrip = new Map();
  for (const { _id, total } of rows) {
    const key = String(_id.trip);
    if (!byTrip.has(key)) byTrip.set(key, emptyCategories());
    byTrip.get(key)[_id.category] = roundMoney(total);
  }
  return byTrip;
}

function present(trip, spentByCategory = emptyCategories()) {
  const data = trip.toJSON();
  const sum = (values) => roundMoney(Object.values(values).reduce((total, value) => total + value, 0));
  const spent = sum(spentByCategory);
  return {
    ...data,
    durationDays: countDays(data.startDate, data.endDate),
    estimatedTotal: sum(data.estimates),
    spent,
    spentByCategory,
    remaining: roundMoney(data.budget - spent),
  };
}

function assertValid(trip) {
  const errors = findTripProblems(trip);
  const [first] = Object.values(errors);
  if (first) throw badRequest(first, errors);
}

/** Finds a trip that belongs to this user. Someone else's trip looks exactly like a missing one. */
export async function findOwnTrip(userId, tripId, select) {
  const trip = await Trip.findOne({ _id: tripId, user: userId }).select(select);
  if (!trip) throw notFound('Trip');
  return trip;
}

async function presentOne(trip) {
  const totals = await sumExpenses({ user: trip.user, trip: trip._id });
  return present(trip, totals.get(trip.id));
}

export async function listTrips(userId) {
  const [trips, totals] = await Promise.all([
    Trip.find({ user: userId }).sort({ startDate: -1, createdAt: -1 }),
    sumExpenses({ user: userId, trip: { $ne: null } }),
  ]);
  return trips.map((trip) => present(trip, totals.get(trip.id)));
}

export const getTrip = async (userId, tripId) => presentOne(await findOwnTrip(userId, tripId));

export async function createTrip(userId, input) {
  assertValid(input);
  return present(await Trip.create({ ...input, user: userId }));
}

export async function updateTrip(userId, tripId, { estimates, ...changes }) {
  const trip = await findOwnTrip(userId, tripId);
  trip.set(changes);
  for (const [category, value] of Object.entries(estimates ?? {})) trip.set(`estimates.${category}`, value);
  assertValid(trip);
  await trip.save();
  return presentOne(trip);
}

export async function deleteTrip(userId, tripId) {
  const trip = await findOwnTrip(userId, tripId);
  // Expenses go first: if this stops halfway, the trip is still there and can be deleted again.
  await Expense.deleteMany({ user: userId, trip: trip._id });
  await trip.deleteOne();
}

export async function getPlan(userId, tripId) {
  const trip = await findOwnTrip(userId, tripId, '+plan');
  if (!trip.plan) throw notFound('Plan');
  return trip.plan;
}

export async function savePlan(userId, tripId, plan) {
  const trip = await findOwnTrip(userId, tripId, '+plan');
  trip.set('plan', plan);
  trip.markModified('plan');
  await trip.save();
  return trip.plan;
}
