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

export const shiftDays = (date, delta) => new Date(Date.parse(date) + delta * DAY_MS).toISOString().slice(0, 10);

/** 29 February becomes 1 March in a year that does not have it. */
export function shiftYears(date, delta) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year + delta, month - 1, day)).toISOString().slice(0, 10);
}
