import { CATEGORIES, CATEGORY_IDS, PAYMENTS } from '@/features/expenses/categories';
import type { Expense } from '@/features/expenses/data';
import type { Trip } from '@/features/trips/data';
import { addUp } from '@/lib/money';

/** "6" and "12" are a number of months, "2026" is that whole year. */
export const DEFAULT_PERIOD = '6';

const monthOf = (date: string) => date.slice(0, 7);
const label = (options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options });
  return (month: string) => formatter.format(Date.parse(`${month}-01`));
};
export const monthName = label({ month: 'long', year: 'numeric' });
export const shortMonth = label({ month: 'short' });
export const monthLetter = label({ month: 'narrow' });

function shiftMonth(month: string, by: number) {
  const [year = 0, number = 0] = month.split('-').map(Number);
  return new Date(Date.UTC(year, number - 1 + by, 1)).toISOString().slice(0, 7);
}

/** Every year with an expense, newest first. */
export const yearsOf = (expenses: Expense[]) =>
  [...new Set(expenses.map(({ date }) => date.slice(0, 4)))].sort().reverse();

function monthsIn(period: string, expenses: Expense[], now: string) {
  if (/^\d{4}$/.test(period)) return Array.from({ length: 12 }, (_, index) => shiftMonth(`${period}-01`, index));
  const count = period === '12' ? 12 : 6;
  // Tickets booked in advance can be dated later than today. The range ends there, so they are not hidden.
  const last = [monthOf(now), ...expenses.map(({ date }) => monthOf(date))].sort().at(-1)!;
  return Array.from({ length: count }, (_, index) => shiftMonth(last, index - count + 1));
}

const total = (expenses: Expense[]) => addUp(expenses.map(({ amount }) => amount));

/** Everything the page shows, only from what the user saved. */
export function makeReport(period: string, allExpenses: Expense[], allTrips: Trip[], now: string) {
  const months = monthsIn(period, allExpenses, now);
  const inPeriod = (date: string) => months.includes(monthOf(date));
  const expenses = allExpenses.filter(({ date }) => inPeriod(date));
  return {
    expenses,
    total: total(expenses),
    months: months.map((month) => {
      const own = expenses.filter(({ date }) => monthOf(date) === month);
      return { month, count: own.length, total: total(own) };
    }),
    categories: CATEGORY_IDS.map((id) => ({ id, total: total(expenses.filter(({ category }) => category === id)) }))
      .filter((category) => category.total > 0)
      .sort((a, b) => b.total - a.total),
    trips: allTrips.filter((trip) => inPeriod(trip.startDate) && (trip.status !== 'cancelled' || trip.spent > 0)),
  };
}

/** Quotes a cell, and stops a spreadsheet from running text such as "=1+1" as a formula. */
function cell(value: string | number) {
  if (typeof value === 'number') return String(value);
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

/** Oldest first, one line for each expense. */
export function toCsv(expenses: Expense[], trips: Trip[]) {
  const tripNames = new Map(trips.map((trip) => [trip.id, `${trip.origin} to ${trip.destination}`]));
  const rows = [...expenses]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((expense) => [
      expense.date,
      expense.description,
      CATEGORIES[expense.category].label,
      tripNames.get(expense.tripId ?? '') ?? '',
      expense.amount,
      PAYMENTS[expense.paymentMethod],
    ]);
  const header = ['Date', 'Description', 'Category', 'Trip', 'Amount (INR)', 'Paid with'];
  return [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n');
}

export function downloadCsv(text: string, fileName: string) {
  // Excel only reads Gujarati, Hindi and ₹ correctly when the file starts with this mark.
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
