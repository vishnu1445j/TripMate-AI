import { Link } from 'react-router-dom';
import { useTrips } from '@/features/trips/data';
import { formatRecentDay } from '@/lib/dates';
import { addUp, rupees } from '@/lib/money';
import { CATEGORIES, PAYMENTS } from './categories';
import type { Expense } from './data';
import { useExpenseLink } from './dialogLink';

/** Expenses under a heading for each day. Expects the newest first, as the server sends them. */
export function ExpenseList({ expenses, showTrip = false }: { expenses: Expense[]; showTrip?: boolean }) {
  const trips = useTrips();
  const expenseLink = useExpenseLink();
  const days = Map.groupBy(expenses, (expense) => expense.date);

  return (
    <div className="grid gap-7">
      {[...days].map(([date, items]) => (
        <section key={date}>
          <div className="flex justify-between gap-4 border-b border-line pb-2 text-sm text-muted tabular-nums">
            <h3 className="font-medium">{formatRecentDay(date)}</h3>
            <p>{rupees(addUp(items.map((item) => item.amount)))}</p>
          </div>
          <ul>
            {items.map((expense) => {
              const { label, icon: Icon } = CATEGORIES[expense.category];
              const trip = showTrip && trips.find((item) => item.id === expense.tripId);
              return (
                <li key={expense.id}>
                  <Link
                    {...expenseLink(expense.id)}
                    className="-mx-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-secondary"
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{expense.description}</span>
                      <span className="block truncate text-sm text-muted">
                        {[label, PAYMENTS[expense.paymentMethod], trip && trip.destination].filter(Boolean).join(', ')}
                      </span>
                    </span>
                    <span className="font-semibold tabular-nums">{rupees(expense.amount)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
