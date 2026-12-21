import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import { CATEGORIES } from '../lib/constants.js';
import { shiftMonth } from '../lib/dates.js';
import { roundMoney } from '../lib/money.js';

/** Spending per month and category. Months without expenses are returned as 0, never made up. */
export async function getSummary(userId, months, now = new Date()) {
  const [[totals], tripCount] = await Promise.all([
    Expense.aggregate([
      { $match: { user: userId } },
      {
        $facet: {
          byMonth: [{ $group: { _id: { $substrCP: ['$date', 0, 7] }, total: { $sum: '$amount' } } }],
          byCategory: [{ $group: { _id: '$category', total: { $sum: '$amount' } } }],
          overall: [{ $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }],
        },
      },
    ]),
    Trip.countDocuments({ user: userId }),
  ]);

  const monthTotals = new Map(totals.byMonth.map((row) => [row._id, row.total]));
  const categoryTotals = new Map(totals.byCategory.map((row) => [row._id, row.total]));
  // Advance bookings can be dated later than today; end the range there so they are not hidden.
  const lastMonth = [now.toISOString().slice(0, 7), ...monthTotals.keys()].sort().at(-1);

  return {
    totalSpent: roundMoney(totals.overall[0]?.total ?? 0),
    expenseCount: totals.overall[0]?.count ?? 0,
    tripCount,
    byMonth: Array.from({ length: months }, (_, index) => {
      const month = shiftMonth(lastMonth, index - months + 1);
      return { month, total: roundMoney(monthTotals.get(month) ?? 0) };
    }),
    byCategory: Object.fromEntries(CATEGORIES.map((key) => [key, roundMoney(categoryTotals.get(key) ?? 0)])),
  };
}
