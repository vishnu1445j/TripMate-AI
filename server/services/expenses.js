import Expense from '../models/Expense.js';
import { notFound } from '../lib/errors.js';
import { findOwnTrip } from './trips.js';

async function findOwnExpense(userId, expenseId) {
  const expense = await Expense.findOne({ _id: expenseId, user: userId });
  if (!expense) throw notFound('Expense');
  return expense;
}

/** Turns the API's tripId into the stored trip field, after checking the trip belongs to the user. */
async function withTrip(userId, { tripId, ...input }) {
  if (tripId === undefined) return input;
  if (tripId !== null) await findOwnTrip(userId, tripId);
  return { ...input, trip: tripId };
}

export function listExpenses(userId, { tripId }) {
  return Expense.find({ user: userId, ...(tripId && { trip: tripId }) }).sort({ date: -1, createdAt: -1 });
}

export async function createExpense(userId, input) {
  return Expense.create({ ...(await withTrip(userId, input)), user: userId });
}

export async function updateExpense(userId, expenseId, input) {
  const expense = await findOwnExpense(userId, expenseId);
  expense.set(await withTrip(userId, input));
  return expense.save();
}

export async function deleteExpense(userId, expenseId) {
  const expense = await findOwnExpense(userId, expenseId);
  await expense.deleteOne();
}
