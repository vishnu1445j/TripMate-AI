import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { useExpenses } from '@/features/expenses/data';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { ExpenseList } from '@/features/expenses/ExpenseList';
import { CategoryBars } from './CategoryBars';
import { useTrip } from './data';
import { MoneyLeft } from './MoneyLeft';
import { tripPhase } from './timing';
import { WeatherSection } from './WeatherSection';

const RECENT = 5;
const textLink = 'inline-flex shrink-0 min-h-11 items-center font-semibold text-primary underline underline-offset-4';

export function OverviewTab() {
  const trip = useTrip();
  const expenseLink = useExpenseLink();
  const isAhead = ['now', 'upcoming'].includes(tripPhase(trip));
  const expenses = useExpenses().filter((expense) => expense.tripId === trip.id);

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid content-start gap-10">
        <MoneyLeft trip={trip} />
        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="font-heading text-xl font-semibold">Where the money goes</h2>
            <Link to="budget" className={textLink}>{trip.estimatedTotal > 0 ? 'Change amounts' : 'Set amounts'}</Link>
          </div>
          <CategoryBars trip={trip} />
        </section>
      </div>
      <div className="grid min-w-0 content-start gap-10">
        {isAhead && <WeatherSection trip={trip} />}
        <section>
          <div className="mb-4 flex min-h-11 items-center justify-between gap-4">
            <h2 className="font-heading text-xl font-semibold">Latest expenses</h2>
            {expenses.length > RECENT && <Link to="expenses" className={textLink}>See all {expenses.length}</Link>}
          </div>
          {expenses.length > 0 ? (
            <ExpenseList expenses={expenses.slice(0, RECENT)} />
          ) : (
            <div className="grid justify-items-start gap-4">
              <p className="text-muted">Nothing spent yet. Add your tickets or hotel first if you have booked them.</p>
              <ButtonLink {...expenseLink('new')}>Add expense</ButtonLink>
            </div>
          )}
        </section>
        {isAhead && (
          <section className="grid justify-items-start gap-4">
            <div>
              <h2 className="font-heading text-xl font-semibold">Tickets and hotels</h2>
              <p className="mt-1 text-muted">See buses, trains, flights and rooms for your dates.</p>
            </div>
            <ButtonLink variant="secondary" to="book">Find tickets and a hotel</ButtonLink>
          </section>
        )}
        <section>
          <h2 className="font-heading text-xl font-semibold">Your preferences</h2>
          <p className="mt-2 text-muted">
            {trip.travelStyle} travel
            {trip.interests.length > 0 && `. Interested in ${trip.interests.join(', ').toLowerCase()}`}.
          </p>
        </section>
      </div>
    </div>
  );
}
