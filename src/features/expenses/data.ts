import { queryOptions, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useChange } from '@/lib/useChange';
import type { Category, PaymentMethod } from './categories';

export type ExpenseInput = {
  tripId: string | null;
  description: string;
  category: Category;
  amount: number;
  date: string;
  paymentMethod: PaymentMethod;
};
export type Expense = ExpenseInput & { id: string };

export const expensesQuery = queryOptions({
  queryKey: ['expenses'],
  queryFn: async () => (await api<{ expenses: Expense[] }>('/expenses')).expenses,
});

/** Newest first. Pages inside TravelData only render once this has loaded. */
export const useExpenses = () => useQuery(expensesQuery).data ?? [];

export const useSaveExpense = (id: string | undefined, onDone: () => void) =>
  useChange(
    (input: ExpenseInput) =>
      id
        ? api(`/expenses/${id}`, { method: 'PATCH', body: input })
        : api('/expenses', { method: 'POST', body: input }),
    onDone
  );

export const useDeleteExpense = (onDone: () => void) =>
  useChange((id: string) => api(`/expenses/${id}`, { method: 'DELETE' }), onDone);
