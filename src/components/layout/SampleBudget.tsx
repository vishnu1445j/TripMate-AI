import { Meter } from '@/components/ui/Meter';
import { addUp, rupees } from '@/lib/money';

const ROWS = [
  { label: 'Train and cabs', planned: 4200, spent: 3860 },
  { label: 'Hotel', planned: 7500, spent: 7500 },
  { label: 'Food', planned: 3600, spent: 2140 },
  { label: 'Tickets', planned: 1800, spent: 650 },
];

/** Shows what the app does, with numbers that are clearly an example. */
export function SampleBudget() {
  const left = addUp(ROWS.map((row) => row.planned)) - addUp(ROWS.map((row) => row.spent));
  return (
    <div className="w-full max-w-md">
      <p className="text-white/80">Example: Ahmedabad to Udaipur, 3 days</p>
      <p className="mt-2 font-heading text-5xl leading-tight font-semibold tabular-nums">
        {rupees(left)} <span className="font-normal text-white/80">left to spend</span>
      </p>
      <dl className="mt-10 grid gap-6">
        {ROWS.map((row, index) => (
          <div key={row.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 tabular-nums">
            <dt>{row.label}</dt>
            <dd className="text-white/80">
              <span className="font-semibold text-white">{rupees(row.spent)}</span> of {rupees(row.planned)}
            </dd>
            <dd className="col-span-2">
              <Meter value={row.spent} max={row.planned} onDark delay={index * 90} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
