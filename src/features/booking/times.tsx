import { countDays, plural } from '@/lib/dates';

/** "2026-12-26 22:20" to "10:20 pm". */
export function clock(dateTime: string) {
  const [hours = 0, minutes = 0] = dateTime.split(' ')[1]!.split(':').map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`;
}

/** Days between leaving and arriving, for a flight past midnight. */
export const daysLater = (departs: string, arrives: string) =>
  countDays(departs.split(' ')[0]!, arrives.split(' ')[0]!) - 1;

/** "10:20 pm to 7:50 am (1 day later)" */
export function Times({ departs, arrives }: { departs: string; arrives: string }) {
  const later = daysLater(departs, arrives);
  return (
    <>
      {clock(departs)} to {clock(arrives)}
      {later > 0 && <span className="text-sm font-normal text-muted"> ({plural(later, 'day')} later)</span>}
    </>
  );
}

export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return [hours > 0 && `${hours} h`, minutes % 60 > 0 && `${minutes % 60} min`].filter(Boolean).join(' ');
}

export const checkedText = (checkedAt: string) =>
  `Checked at ${new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date(checkedAt))}`;
