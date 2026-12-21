import { useEffect, useState } from 'react';
import { Meter } from '@/components/ui/Meter';
import { CATEGORIES } from '@/features/expenses/categories';
import { cn } from '@/lib/cn';
import { addUp, rupees } from '@/lib/money';
import { useInView } from '@/lib/useInView';
import { BUDGET, EXPENSES, SPENT_BEFORE } from './sample';

const STEP_MS = 900;

/** Adds the example expenses one by one, and the money left goes down with each. It runs once. */
export function SpendingDemo() {
  const { ref, seen } = useInView<HTMLDivElement>();
  const [added, setAdded] = useState(0);

  useEffect(() => {
    if (!seen || added === EXPENSES.length) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true;
    const timer = setTimeout(() => setAdded(still ? EXPENSES.length : added + 1), still ? 0 : STEP_MS);
    return () => clearTimeout(timer);
  }, [seen, added]);

  const spent = addUp([SPENT_BEFORE, ...EXPENSES.slice(0, added).map(({ amount }) => amount)]);

  return (
    <div ref={ref} className="w-full max-w-lg">
      <p className="font-heading text-5xl leading-tight font-semibold tabular-nums sm:text-6xl">
        {rupees(BUDGET - spent)} <span className="block text-3xl font-normal text-white/80 sm:text-4xl">left to spend</span>
      </p>
      <div className="mt-5 [&>div>div]:transition-[width] [&>div>div]:duration-500">
        <Meter value={spent} max={BUDGET} onDark />
      </div>
      <ul className="mt-7 divide-y divide-white/15">
        {EXPENSES.map(({ name, category, amount }, index) => {
          const { icon: Icon, label } = CATEGORIES[category];
          return (
            <li
              key={name}
              className={cn(
                'flex items-center gap-4 py-3.5 transition duration-500',
                index >= added && 'translate-y-2 opacity-0'
              )}
            >
              <Icon size={20} aria-hidden="true" className="shrink-0 text-[#f2a31b]" />
              <span className="min-w-0 flex-1">
                {name} <span className="block text-sm text-white/75">{label}</span>
              </span>
              <span className="font-semibold tabular-nums">{rupees(amount)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
