const ROWS = [
  { label: 'Train and cabs', planned: 4200, spent: 3860 },
  { label: 'Hotel', planned: 7500, spent: 7500 },
  { label: 'Food', planned: 3600, spent: 2140 },
  { label: 'Tickets', planned: 1800, spent: 650 },
];

const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const sum = (key: 'planned' | 'spent') => ROWS.reduce((total, row) => total + row[key], 0);

/** Shows what the app does, with numbers that are clearly an example. */
export function SampleBudget() {
  return (
    <div className="w-full max-w-md">
      <p className="text-white/80">Example: Ahmedabad to Udaipur, 3 days</p>
      <p className="mt-2 font-heading text-5xl leading-tight font-semibold tabular-nums">
        {rupees.format(sum('planned') - sum('spent'))} <span className="font-normal text-white/80">left to spend</span>
      </p>
      <dl className="mt-10 grid gap-6">
        {ROWS.map((row, index) => (
          <div key={row.label} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 tabular-nums">
            <dt>{row.label}</dt>
            <dd className="text-white/80">
              <span className="font-semibold text-white">{rupees.format(row.spent)}</span> of {rupees.format(row.planned)}
            </dd>
            <dd aria-hidden="true" className="col-span-2 h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full origin-left animate-grow rounded-full bg-[#f2a31b]"
                style={{ width: `${(row.spent / row.planned) * 100}%`, animationDelay: `${index * 90}ms` }}
              />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
