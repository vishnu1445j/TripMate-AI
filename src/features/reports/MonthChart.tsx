import { useState } from 'react';
import { cn } from '@/lib/cn';
import { plural } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { monthLetter, monthName, shortMonth } from './report';

type Month = { month: string; total: number; count: number };

/** One column for each month. Pointing at, tapping or tabbing to a column shows its amount above. */
export function MonthChart({ months }: { months: Month[] }) {
  const lastUsed = months.findLast(({ total }) => total > 0) ?? months.at(-1)!;
  const [picked, setPicked] = useState<string>();
  const shown = months.find(({ month }) => month === picked) ?? lastUsed;
  const highest = Math.max(...months.map(({ total }) => total));

  return (
    <div>
      <p className="tabular-nums">
        <span className="font-semibold">{monthName(shown.month)}:</span> {rupees(shown.total)}
        <span className="text-muted"> in {plural(shown.count, 'expense')}</span>
      </p>
      <p className="mt-4 border-t border-dashed border-line pt-1 text-xs text-muted tabular-nums">{rupees(highest)}</p>
      <div className="flex">
        {months.map(({ month, total, count }) => (
          <button
            key={month}
            type="button"
            aria-pressed={month === shown.month}
            aria-label={`${monthName(month)}: ${rupees(total)} in ${plural(count, 'expense')}`}
            onClick={() => setPicked(month)}
            onFocus={() => setPicked(month)}
            onPointerEnter={() => setPicked(month)}
            className={cn('min-w-0 flex-1 rounded-lg transition-colors', month === shown.month && 'bg-secondary')}
          >
            <span className="flex h-40 items-end justify-center border-b border-control">
              <span
                className="w-3/5 max-w-10 origin-bottom animate-grow-up rounded-t bg-primary"
                // Even a small amount stays visible next to a big one.
                style={{ height: total > 0 ? `max(3px, ${(total / highest) * 100}%)` : 0 }}
              />
            </span>
            <span className={cn('block py-2 text-xs', month === shown.month ? 'font-semibold' : 'text-muted')}>
              <span className={cn(months.length > 6 && 'hidden sm:inline')}>{shortMonth(month)}</span>
              {months.length > 6 && <span className="sm:hidden">{monthLetter(month)}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
