import { Download } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/Field';
import { Meter } from '@/components/ui/Meter';
import { PageMessage } from '@/components/ui/PageState';
import { CATEGORIES } from '@/features/expenses/categories';
import { useExpenses } from '@/features/expenses/data';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { useTrips, type Trip } from '@/features/trips/data';
import { formatRange, plural, today } from '@/lib/dates';
import { rupees } from '@/lib/money';
import { MonthChart } from './MonthChart';
import { DEFAULT_PERIOD, downloadCsv, makeReport, monthName, toCsv, yearsOf } from './report';

const sectionTitle = 'font-heading text-2xl font-semibold';

function TripRow({ trip }: { trip: Trip }) {
  const over = trip.remaining < 0;
  return (
    <li>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <Link
          to={`/trips/${trip.id}/budget`}
          className="inline-flex min-h-11 items-center font-semibold underline decoration-control underline-offset-4 hover:decoration-primary"
        >
          {trip.destination}
        </Link>
        <p className="text-muted tabular-nums">
          <span className="font-semibold text-text">{rupees(trip.spent)}</span> of {rupees(trip.budget)}
          {over && <span className="text-danger"> ({rupees(-trip.remaining)} over)</span>}
        </p>
      </div>
      <Meter value={trip.spent} max={trip.budget} />
      <p className="mt-1.5 text-sm text-muted">{formatRange(trip.startDate, trip.endDate)}</p>
    </li>
  );
}

export function ReportsPage() {
  const expenses = useExpenses();
  const trips = useTrips();
  const expenseLink = useExpenseLink();
  const [params, setParams] = useSearchParams();

  if (expenses.length === 0) {
    return (
      <PageMessage title="Nothing to report yet" action={<ButtonLink {...expenseLink('new')}>Add expense</ButtonLink>}>
        <title>Reports | TripMate</title>
        Add your first expense, and this page shows where your money goes, month by month and trip by trip.
      </PageMessage>
    );
  }

  const years = yearsOf(expenses);
  const asked = params.get('period') ?? '';
  const period = asked === '12' || years.includes(asked) ? asked : DEFAULT_PERIOD;
  const report = makeReport(period, expenses, trips, today());
  const [first, last] = [report.months[0]!.month, report.months.at(-1)!.month];
  const [top] = report.categories;

  return (
    <div className="mx-auto max-w-3xl px-5 py-8">
      <title>Reports | TripMate</title>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <h1 className="font-heading text-4xl font-semibold">Reports</h1>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40">
            <SelectField
              label="Time"
              value={period}
              onChange={(event) => setParams({ period: event.target.value }, { replace: true, preventScrollReset: true })}
            >
              <option value="6">6 months</option>
              <option value="12">12 months</option>
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </SelectField>
          </div>
          <Button
            variant="secondary"
            disabled={report.expenses.length === 0}
            onClick={() => downloadCsv(toCsv(report.expenses, trips), `tripmate-expenses-${first}-to-${last}.csv`)}
          >
            <Download size={18} aria-hidden="true" />
            Download CSV
          </Button>
        </div>
      </div>

      <p className="mt-8 text-muted">{monthName(first)} to {monthName(last)}</p>
      <p className="mt-1 font-heading text-5xl font-semibold tabular-nums">{rupees(report.total)}</p>
      <p className="mt-2 text-muted">
        spent in {plural(report.expenses.length, 'expense')}
        {top && `, most of it on ${CATEGORIES[top.id].label.toLowerCase()}`}.
      </p>

      {report.expenses.length > 0 && (
        <>
          <section className="mt-10">
            <h2 className={`${sectionTitle} mb-3`}>By month</h2>
            <MonthChart key={period} months={report.months} />
          </section>
          <section className="mt-10">
            <h2 className={sectionTitle}>By category</h2>
            <dl className="mt-5 grid gap-5">
              {report.categories.map(({ id, total }) => (
                <div key={id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1.5 tabular-nums">
                  <dt>{CATEGORIES[id].label}</dt>
                  <dd>
                    <span className="font-semibold">{rupees(total)}</span>
                    <span className="text-muted">, {Math.max(1, Math.round((total / report.total) * 100))}%</span>
                  </dd>
                  <dd className="col-span-2"><Meter value={total} max={report.total} /></dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      )}

      {report.trips.length > 0 && (
        <section className="mt-12">
          <h2 className={sectionTitle}>Budget by trip</h2>
          <p className="mt-1 text-muted">Trips that start in these months, with everything you spent on them.</p>
          <ul className="mt-4 grid gap-5">{report.trips.map((trip) => <TripRow key={trip.id} trip={trip} />)}</ul>
        </section>
      )}
    </div>
  );
}
