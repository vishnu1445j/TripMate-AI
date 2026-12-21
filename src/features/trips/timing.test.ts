import { expect, test } from 'vitest';
import { formatRecentDay } from '@/lib/dates';
import { addUp } from '@/lib/money';
import { moneyText } from '@/lib/moneyText';
import type { Trip } from './data';
import { suggestSplit } from './split';
import { currentTrip, daysLeft, tripPhase, whenText } from './timing';

const trip = (startDate: string, endDate: string, status: Trip['status'] = 'upcoming') => ({ startDate, endDate, status });
const udaipur = trip('2026-12-22', '2026-12-24');

test('the dates decide where a trip is, on its first and last day too', () => {
  const on = (now: string) => [tripPhase(udaipur, now), whenText(udaipur, now), daysLeft(udaipur, now)];
  expect(on('2026-12-17')).toEqual(['upcoming', 'Starts in 5 days', 3]);
  expect(on('2026-12-21')).toEqual(['upcoming', 'Starts tomorrow', 3]);
  expect(on('2026-12-22')).toEqual(['now', 'Day 1 of 3', 3]);
  expect(on('2026-12-24')).toEqual(['now', 'Day 3 of 3', 1]);
  expect(on('2026-12-25')).toEqual(['past', 'Ended on 24 Dec 2026', 0]);
  expect(tripPhase(trip('2026-12-22', '2026-12-24', 'cancelled'), '2026-12-23')).toBe('cancelled');
});

test('the current trip is the one under way, or else the next one', () => {
  const past = trip('2026-01-01', '2026-01-02');
  const later = trip('2027-03-01', '2027-03-04');
  const cancelled = trip('2026-12-20', '2026-12-30', 'cancelled');
  expect(currentTrip([later, udaipur, cancelled, past], '2026-12-23')).toBe(udaipur);
  expect(currentTrip([later, udaipur, cancelled, past], '2026-12-26')).toBe(later);
  expect(currentTrip([past, cancelled], '2026-12-26')).toBeUndefined();
});

test('a suggested split always adds up to the budget', () => {
  for (const budget of [1, 99, 750, 4999.5, 20_000, 33_333, 100_000_000]) {
    const amounts = Object.values(suggestSplit(budget));
    expect(addUp(amounts)).toBe(budget);
    expect(Math.min(...amounts)).toBeGreaterThanOrEqual(0);
  }
});

test('money is read the way people type it', () => {
  const read = (text: string) => moneyText('Enter an amount.').safeParse(text);
  expect(read(' ₹1,25,000.50 ').data).toBe(125000.5);
  for (const bad of ['', '-5', '12.345', '1e5', 'abc', '100000001']) expect(read(bad).success).toBe(false);
  expect(addUp([0.1, 0.2])).toBe(0.3);
});

test('recent days have names', () => {
  expect(formatRecentDay('2027-01-01', '2027-01-01')).toBe('Today');
  expect(formatRecentDay('2026-12-31', '2027-01-01')).toBe('Yesterday');
  expect(formatRecentDay('2026-12-30', '2027-01-01')).toContain('30 Dec');
});
