import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { MoneyField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { CATEGORIES, CATEGORY_IDS } from '@/features/expenses/categories';
import { showServerError } from '@/lib/formErrors';
import { addUp, rupees } from '@/lib/money';
import { moneyText } from '@/lib/moneyText';
import { useTrip, useUpdateTrip, type Amounts } from './data';
import { suggestSplit } from './split';

// An empty field means "nothing planned".
const amount = z.string().transform((value) => value.trim() || '0').pipe(moneyText(''));
const schema = z.object({
  transportation: amount,
  accommodation: amount,
  food: amount,
  activities: amount,
  shopping: amount,
  misc: amount,
});

const toDraft = (amounts: Amounts) =>
  Object.fromEntries(CATEGORY_IDS.map((id) => [id, amounts[id] ? String(amounts[id]) : ''])) as z.input<typeof schema>;

export function BudgetTab() {
  const trip = useTrip();
  const update = useUpdateTrip(trip.id);
  const { register, handleSubmit, reset, watch, setError, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: toDraft(trip.estimates),
  });
  const { errors, isDirty, isSubmitting } = formState;

  const draft = watch();
  const typed = schema.safeParse(draft);
  const unplanned = typed.success ? trip.budget - addUp(Object.values(typed.data)) : null;

  const submit = handleSubmit((estimates) =>
    update.mutateAsync({ estimates }).then(
      () => reset(toDraft(estimates)),
      (error) => showServerError(error, [], setError)
    )
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <h2 className="font-heading text-2xl font-semibold">Plan by category</h2>
      <p className="mt-1 text-muted">
        Decide how much of your {rupees(trip.budget)} goes where. Leave a field empty if you do not want to plan it.
      </p>
      {CATEGORY_IDS.every((id) => !draft[id]) && (
        <Button
          variant="secondary"
          className="mt-5"
          onClick={() => reset(toDraft(suggestSplit(trip.budget)), { keepDefaultValues: true })}
        >
          Fill in a simple split
        </Button>
      )}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {CATEGORY_IDS.map((id) => (
          <MoneyField
            key={id}
            label={`${CATEGORIES[id].label} (₹)`}
            hint={`${rupees(trip.spentByCategory[id])} spent so far`}
            error={errors[id]?.message}
            {...register(id)}
          />
        ))}
      </div>
      <p role="status" className="mt-6 text-lg font-medium tabular-nums">
        {unplanned === null
          ? ''
          : unplanned > 0
            ? `${rupees(unplanned)} of your budget is not planned yet.`
            : unplanned < 0
              ? `This plan is ${rupees(-unplanned)} more than your budget.`
              : 'Your whole budget is planned.'}
      </p>
      {errors.root && <div className="mt-4"><Notice tone="danger">{errors.root.message}</Notice></div>}
      <Button type="submit" className="mt-5 w-full sm:w-auto" loading={isSubmitting} disabled={!isDirty}>
        {isDirty || !update.isSuccess ? 'Save plan' : 'Plan saved'}
      </Button>
    </form>
  );
}
