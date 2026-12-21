import type { Category } from '@/features/expenses/categories';

// One example trip for the whole page: Ahmedabad to Udaipur, 3 days, 2 people, ₹20,000.

export const TODAY = [
  { time: '9:30 am', name: 'City Palace' },
  { time: '12:30 pm', name: 'Jagdish Temple' },
  { time: '5:00 pm', name: 'Boat ride on Lake Pichola' },
];

export const DAYS = [
  { day: 'Day 1', stops: ['Fateh Sagar Lake', 'Saheliyon ki Bari', 'Dinner near the old city'] },
  { day: 'Day 2', stops: TODAY.map(({ name }) => name) },
  { day: 'Day 3', stops: ['Sajjangarh Fort', 'Hathi Pol market', 'Evening train home'] },
];

/** What the Book tab shows for this route. See server/lib/fares.js. */
export const FARES = [
  { name: 'Bus', low: 350, high: 1350 },
  { name: 'Train, Sleeper', low: 180, high: 320 },
  { name: 'Train, AC 3-tier', low: 490, high: 860 },
  { name: 'Train, AC 2-tier', low: 680, high: 1200 },
];

export const BUDGET = 20_000;
export const SPENT_BEFORE = 6_200;
export const EXPENSES: { name: string; category: Category; amount: number }[] = [
  { name: 'Hotel, two nights', category: 'accommodation', amount: 4400 },
  { name: 'Lunch thali for two', category: 'food', amount: 480 },
  { name: 'Auto to the lake', category: 'transportation', amount: 120 },
  { name: 'Boat tickets', category: 'activities', amount: 350 },
];
