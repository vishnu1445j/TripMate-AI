const DAY_MS = 86_400_000;

/** Number of calendar days in a trip, counting both the first and the last day. */
export function countDays(startDate, endDate) {
  return Math.round((Date.parse(endDate) - Date.parse(startDate)) / DAY_MS) + 1;
}

/** 'YYYY-MM' shifted by a number of months. */
export function shiftMonth(month, delta) {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + delta, 1)).toISOString().slice(0, 7);
}
