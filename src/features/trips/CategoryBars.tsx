import { Meter } from '@/components/ui/Meter';
import { CATEGORIES, CATEGORY_IDS } from '@/features/expenses/categories';
import { rupees } from '@/lib/money';
import type { Trip } from './data';

/** Spent next to planned, for every category that has either. */
export function CategoryBars({ trip }: { trip: Trip }) {
  const used = CATEGORY_IDS.filter((id) => trip.estimates[id] > 0 || trip.spentByCategory[id] > 0);
  if (used.length === 0) {
    return <p className="text-muted">Split your budget into travel, stay, food and more, and see which part runs out first.</p>;
  }
  return (
    <dl className="grid gap-5">
      {used.map((id) => {
        const planned = trip.estimates[id];
        const spent = trip.spentByCategory[id];
        return (
          <div key={id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 tabular-nums">
            <dt>{CATEGORIES[id].label}</dt>
            <dd className="text-muted">
              <span className="font-semibold text-text">{rupees(spent)}</span>
              {planned > 0 ? ` of ${rupees(planned)}` : ', not planned'}
              {planned > 0 && spent > planned && (
                <span className="text-danger"> ({rupees(spent - planned)} over)</span>
              )}
            </dd>
            {planned > 0 && <dd className="col-span-2"><Meter value={spent} max={planned} /></dd>}
          </div>
        );
      })}
    </dl>
  );
}
