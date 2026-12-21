import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { routes } from '@/app/router';
import type { Expense } from '@/features/expenses/data';
import type { Trip } from '@/features/trips/data';
import { mockApi, openApp } from '@/test/utils';
import { makeReport, toCsv } from './report';

const NOW = '2026-12-21';
const expense = (changes: Partial<Expense>): Expense => ({
  id: 'e', tripId: null, description: 'Tea', category: 'food', amount: 10, date: NOW, paymentMethod: 'upi', ...changes,
});
const trip = { id: 't', origin: 'Surat', destination: 'Goa', startDate: '2026-12-01', endDate: '2026-12-03', status: 'upcoming', spent: 1500, budget: 1000, remaining: -500 } as Trip;

test('the report adds up in paise and keeps empty months as 0', () => {
  const expenses = [
    expense({ amount: 0.1 }),
    expense({ amount: 0.2, category: 'misc' }),
    expense({ amount: 99, date: '2026-10-31' }),
    expense({ amount: 5000, date: '2025-02-01' }),
  ];
  const report = makeReport('6', expenses, [trip], NOW);
  expect(report.months.map(({ month, total }) => [month, total])).toEqual([
    ['2026-07', 0], ['2026-08', 0], ['2026-09', 0], ['2026-10', 99], ['2026-11', 0], ['2026-12', 0.3],
  ]);
  expect(report.total).toBe(99.3);
  expect(report.categories).toEqual([{ id: 'food', total: 99.1 }, { id: 'misc', total: 0.2 }]);
  expect(report.trips).toEqual([trip]);

  const year = makeReport('2025', expenses, [trip], NOW);
  expect([year.months.length, year.months[0]!.month, year.total, year.trips.length]).toEqual([12, '2025-01', 5000, 0]);
  // A ticket for March is not hidden.
  expect(makeReport('6', [expense({ date: '2027-03-02' })], [], NOW).months.at(-1)).toEqual({ month: '2027-03', total: 10, count: 1 });
  expect(makeReport('6', [], [{ ...trip, status: 'cancelled', spent: 0 }], NOW).trips).toEqual([]);
});

test('the CSV has one safe line for each expense, oldest first', () => {
  const rows = toCsv(
    [
      expense({ description: '=HYPERLINK("http://evil.example")', amount: 1200.5 }),
      expense({ description: 'ચા, "ખાસ"', date: '2026-12-01', tripId: 't', category: 'transportation', paymentMethod: 'cash' }),
    ],
    [trip]
  ).split('\r\n');
  expect(rows).toEqual([
    '"Date","Description","Category","Trip","Amount (INR)","Paid with"',
    '"2026-12-01","ચા, ""ખાસ""","Travel","Surat to Goa",10,"Cash"',
    `"2026-12-21","'=HYPERLINK(""http://evil.example"")","Food","",1200.5,"UPI"`,
  ]);
});

const me = { id: '1', name: 'Asha', email: 'asha@example.com', homeCity: '', travelStyle: 'Standard', createdAt: '2026-01-05T10:00:00Z' };
const open = (expenses: Expense[]) => {
  mockApi({ 'GET /auth/me': [200, { user: me }], 'GET /trips': [200, { trips: [trip] }], 'GET /expenses': [200, { expenses }] });
  return openApp(routes, '/reports');
};

test('a month and a year can be picked, and the file has what is on screen', async () => {
  const files: Blob[] = [];
  vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: (blob: Blob) => (files.push(blob), 'blob:x'), revokeObjectURL: () => {} }));
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  const { router } = open([expense({ date: '2025-02-01', amount: 700 }), expense({ id: 'f', date: '2025-05-01', amount: 300 })]);
  await userEvent.selectOptions(await screen.findByLabelText('Time'), '2025');
  expect(screen.getAllByText('₹1,000')).toHaveLength(2); // In total, and for food.
  expect(router.state.location.search).toBe('?period=2025');
  await userEvent.click(screen.getByRole('button', { name: 'February 2025: ₹700 in 1 expense' }));
  screen.getByText('February 2025:');
  await userEvent.click(screen.getByRole('button', { name: 'Download CSV' }));
  expect(click).toHaveBeenCalledOnce();
  expect((await files[0]!.text()).split('\r\n')).toHaveLength(3);
  click.mockRestore();
});

test('without expenses the page says what to do', async () => {
  open([]);
  await screen.findByRole('heading', { name: 'Nothing to report yet' });
  expect(within(screen.getByRole('main')).getByRole<HTMLAnchorElement>('link', { name: 'Add expense' }).href).toMatch(/expense=new/);
});
