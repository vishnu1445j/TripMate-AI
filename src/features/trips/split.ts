import { CATEGORY_IDS, type Category } from '@/features/expenses/categories';
import type { Amounts } from './data';

const PERCENT: Record<Category, number> = {
  transportation: 25,
  accommodation: 35,
  food: 20,
  activities: 10,
  shopping: 5,
  misc: 5,
};

/** A simple starting plan in round numbers. "Other" takes the remainder, so it always adds up to the budget. */
export function suggestSplit(budget: number): Amounts {
  const roundTo = budget >= 5000 ? 100 : 10;
  const amounts = Object.fromEntries(
    CATEGORY_IDS.map((id) => [id, Math.floor((budget * PERCENT[id]) / 100 / roundTo) * roundTo])
  ) as Amounts;
  const others = CATEGORY_IDS.filter((id) => id !== 'misc').reduce((sum, id) => sum + amounts[id], 0);
  amounts.misc = Math.round((budget - others) * 100) / 100;
  return amounts;
}
