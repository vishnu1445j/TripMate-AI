// Dates are plain "YYYY-MM-DD" strings everywhere: a calendar day, with no time zone.
const DAY_MS = 86_400_000;

const formatter = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC', ...options });

const full = formatter({ year: 'numeric' });
const short = formatter({});
const shortWithWeekday = formatter({ weekday: 'short' });
const withWeekday = formatter({ weekday: 'short', year: 'numeric' });

/** Today where the user is, not in UTC: at 2 am in India the UTC date is still yesterday. */
export function today() {
  const now = new Date();
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10);

/** Counts both the first and the last day. */
export const countDays = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / DAY_MS) + 1;

export const formatDay = (date: string) => full.format(Date.parse(date));

/** Without the year, for days inside a trip. */
export const formatShortDay = (date: string) => short.format(Date.parse(date));
export const formatTripDay = (date: string) => shortWithWeekday.format(Date.parse(date));

export const formatRange = (start: string, end: string) => full.formatRange(Date.parse(start), Date.parse(end));

/** For headings above a day's expenses. */
export function formatRecentDay(date: string, now = today()) {
  if (date === now) return 'Today';
  if (date === addDays(now, -1)) return 'Yesterday';
  return withWeekday.format(Date.parse(date));
}

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
