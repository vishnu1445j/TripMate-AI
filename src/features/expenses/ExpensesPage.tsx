import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { SelectField, TextField } from '@/components/ui/Field';
import { PageMessage } from '@/components/ui/PageState';
import { useTrips } from '@/features/trips/data';
import { plural } from '@/lib/dates';
import { addUp, rupees } from '@/lib/money';
import { CATEGORIES, CATEGORY_IDS } from './categories';
import { useExpenses } from './data';
import { useExpenseLink } from './dialogLink';
import { ExpenseList } from './ExpenseList';

const NO_TRIP = 'none';

export function ExpensesPage() {
  const expenses = useExpenses();
  const trips = useTrips();
  const expenseLink = useExpenseLink();
  // Filters are in the URL, so a refresh keeps them.
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') ?? '');
  const category = params.get('category') ?? '';
  const tripId = params.get('trip') ?? '';

  const setFilter = (name: string, value: string) =>
    setParams(
      (current) => {
        if (value) current.set(name, value);
        else current.delete(name);
        return current;
      },
      { replace: true, preventScrollReset: true }
    );

  const clearFilters = () => {
    setSearch('');
    setParams({}, { replace: true, preventScrollReset: true });
  };

  if (expenses.length === 0) {
    return (
      <PageMessage title="No expenses yet" action={<ButtonLink {...expenseLink('new')}>Add expense</ButtonLink>}>
        <title>Expenses | TripMate</title>
        Add what you pay for as you go: tickets, hotels, food. It takes a few seconds.
      </PageMessage>
    );
  }

  const words = search.trim().toLowerCase();
  const shown = expenses.filter(
    (expense) =>
      expense.description.toLowerCase().includes(words) &&
      (!category || expense.category === category) &&
      (!tripId || (expense.tripId ?? NO_TRIP) === tripId)
  );

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <title>Expenses | TripMate</title>
      <h1 className="font-heading text-4xl font-semibold">Expenses</h1>
      <div role="search" className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <TextField
            label="Search"
            type="search"
            autoComplete="off"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setFilter('search', event.target.value);
            }}
          />
        </div>
        <SelectField label="Trip" value={tripId} onChange={(event) => setFilter('trip', event.target.value)}>
          <option value="">All trips</option>
          {trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.destination}</option>)}
          <option value={NO_TRIP}>Not part of a trip</option>
        </SelectField>
        <SelectField label="Category" value={category} onChange={(event) => setFilter('category', event.target.value)}>
          <option value="">All categories</option>
          {CATEGORY_IDS.map((id) => <option key={id} value={id}>{CATEGORIES[id].label}</option>)}
        </SelectField>
      </div>
      <p role="status" className="mt-6 mb-7 text-lg tabular-nums">
        <span className="font-semibold">{rupees(addUp(shown.map((expense) => expense.amount)))}</span> in{' '}
        {plural(shown.length, 'expense')}
      </p>
      {shown.length > 0 ? (
        <ExpenseList expenses={shown} showTrip />
      ) : (
        <div className="grid justify-items-start gap-4">
          <p className="text-muted">Nothing matches these filters.</p>
          <Button variant="secondary" onClick={clearFilters}>Show all expenses</Button>
        </div>
      )}
    </div>
  );
}
