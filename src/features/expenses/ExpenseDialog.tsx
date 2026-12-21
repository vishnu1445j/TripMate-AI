import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMatch } from 'react-router-dom';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { ConfirmButton, Dialog } from '@/components/ui/Dialog';
import { Choice, ChoiceGroup, MoneyField, SelectField, TextField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { useTrips } from '@/features/trips/data';
import { currentTrip } from '@/features/trips/timing';
import { TravelData } from '@/features/trips/TravelData';
import { formatRange, today } from '@/lib/dates';
import { showServerError } from '@/lib/formErrors';
import { rupees } from '@/lib/money';
import { moneyText } from '@/lib/moneyText';
import { CATEGORIES, CATEGORY_IDS, PAYMENT_IDS, PAYMENTS } from './categories';
import { useDeleteExpense, useExpenses, useSaveExpense, type Expense, type ExpenseInput } from './data';
import { useOpenExpense } from './dialogLink';

const schema = z.object({
  amount: moneyText('Enter how much you paid.').refine((value) => value > 0, 'Enter an amount above ₹0.'),
  description: z.string().trim().min(1, 'Enter what it was for.').max(200, 'Use at most 200 characters.'),
  category: z.enum(CATEGORY_IDS, 'Choose a category.'),
  date: z.iso.date('Choose a date.'),
  tripId: z.string().transform((id) => id || null),
  paymentMethod: z.enum(PAYMENT_IDS),
});

function ExpenseForm({ expense, onClose }: { expense?: Expense; onClose: () => void }) {
  const trips = useTrips();
  const openTripId = useMatch('/trips/:tripId/*')?.params.tripId;
  const suggestedTrip = trips.find((trip) => trip.id === openTripId) ?? currentTrip(trips);
  const save = useSaveExpense(expense?.id, onClose);
  const remove = useDeleteExpense(onClose);

  const { register, handleSubmit, setError, setFocus, formState } = useForm<z.input<typeof schema>, unknown, ExpenseInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      amount: expense ? String(expense.amount) : '',
      description: expense?.description ?? '',
      category: expense?.category,
      date: expense?.date ?? today(),
      tripId: expense ? (expense.tripId ?? '') : (suggestedTrip?.id ?? ''),
      paymentMethod: expense?.paymentMethod ?? 'upi',
    },
  });
  const { errors, isSubmitting } = formState;

  // Start typing the amount at once. The form can appear after the dialog, when expenses are still loading.
  useEffect(() => setFocus('amount'), [setFocus]);

  const submit = handleSubmit((input) =>
    save.mutateAsync(input).then(undefined, (error) =>
      showServerError(error, ['amount', 'description', 'category', 'date', 'tripId'], setError)
    )
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <MoneyField
        label="Amount (₹)"
        className="h-14 text-2xl font-semibold"
        error={errors.amount?.message}
        {...register('amount')}
      />
      <TextField label="What was it for?" autoComplete="off" error={errors.description?.message} {...register('description')} />
      <ChoiceGroup label="Category" error={errors.category?.message}>
        {CATEGORY_IDS.map((id) => {
          const { label, icon: Icon } = CATEGORIES[id];
          return (
            <Choice key={id} value={id} {...register('category')}>
              <Icon size={18} aria-hidden="true" />
              {label}
            </Choice>
          );
        })}
      </ChoiceGroup>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Date" type="date" error={errors.date?.message} {...register('date')} />
        <SelectField label="Trip" error={errors.tripId?.message} {...register('tripId')}>
          <option value="">Not part of a trip</option>
          {trips.map((trip) => (
            <option key={trip.id} value={trip.id}>
              {trip.destination}, {formatRange(trip.startDate, trip.endDate)}
            </option>
          ))}
        </SelectField>
      </div>
      <ChoiceGroup label="Paid with">
        {PAYMENT_IDS.map((id) => (
          <Choice key={id} value={id} {...register('paymentMethod')}>{PAYMENTS[id]}</Choice>
        ))}
      </ChoiceGroup>
      {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
      <div className="flex flex-wrap justify-between gap-3">
        <Button type="submit" loading={isSubmitting} className="flex-1">{expense ? 'Save changes' : 'Add expense'}</Button>
        {expense && (
          <ConfirmButton
            label="Delete"
            title="Delete this expense?"
            text={`${expense.description}, ${rupees(expense.amount)}. You cannot undo this.`}
            action={{ ...remove, mutate: () => remove.mutate(expense.id) }}
          />
        )}
      </div>
    </form>
  );
}

function EditExpense({ id, onClose }: { id: string; onClose: () => void }) {
  const expense = useExpenses().find((item) => item.id === id);
  if (!expense) return <p className="text-muted">This expense no longer exists.</p>;
  return <ExpenseForm expense={expense} onClose={onClose} />;
}

/** Lives in the app layout, so an expense can be added from every page. */
export function ExpenseDialog() {
  const { expenseId, close } = useOpenExpense();
  if (!expenseId) return null;
  const isNew = expenseId === 'new';
  return (
    <Dialog key={expenseId} title={isNew ? 'Add expense' : 'Edit expense'} onClose={close}>
      <TravelData>
        {isNew ? <ExpenseForm onClose={close} /> : <EditExpense id={expenseId} onClose={close} />}
      </TravelData>
    </Dialog>
  );
}
