import { ButtonLink } from '@/components/ui/Button';
import { useExpenses } from '@/features/expenses/data';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { ExpenseList } from '@/features/expenses/ExpenseList';
import { plural } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { useTrip } from './data';

export function ExpensesTab() {
  const trip = useTrip();
  const expenseLink = useExpenseLink();
  const expenses = useExpenses().filter((expense) => expense.tripId === trip.id);

  return (
    <div className="max-w-3xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-lg tabular-nums">
          <span className="font-semibold">{rupees(trip.spent)}</span> in {plural(expenses.length, 'expense')}
        </h2>
        <ButtonLink {...expenseLink('new')}>Add expense</ButtonLink>
      </div>
      {expenses.length > 0 ? (
        <ExpenseList expenses={expenses} />
      ) : (
        <p className="text-muted">Nothing spent on this trip yet.</p>
      )}
    </div>
  );
}
