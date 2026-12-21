import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useState } from 'react';
import { useController, useForm, type Path, type UseFormReturn } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Choice, ChoiceGroup, MoneyField, TextField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { CityField } from '@/features/places/CityField';
import type { Place } from '@/features/places/data';
import { addDays, countDays, plural, today } from '@/lib/dates';
import { showServerError } from '@/lib/formErrors';
import { TRAVEL_STYLES, type TripInput } from './data';
import { INTERESTS, tripSchema, type TripDraft } from './form';

type Form = UseFormReturn<TripDraft, unknown, TripInput>;
type PartProps = { form: Form; suggestedDays?: number };

function CityInput({ form, name, label }: { form: Form; name: 'origin' | 'destination'; label: string }) {
  const { control, clearErrors, formState } = form;
  const { field: { onChange: setValue, ...field } } = useController({ control, name });
  const onChange = useCallback(
    (value: Place | string) => {
      setValue(value);
      clearErrors(name); // "Choose a city" is out of date as soon as one is chosen.
    },
    [setValue, clearErrors, name]
  );
  return <CityField {...field} label={label} error={formState.errors[name]?.message} onChange={onChange} />;
}

function WhereAndWhen({ form, suggestedDays = 3 }: PartProps) {
  const { register, watch, getValues, setValue, formState } = form;
  const { errors } = formState;
  const [start, end] = watch(['startDate', 'endDate']);

  const startDate = register('startDate', {
    onChange: ({ target }) => {
      const last = getValues('endDate');
      if (target.value && (!last || last < target.value)) {
        setValue('endDate', addDays(target.value, suggestedDays - 1), { shouldValidate: formState.isSubmitted });
      }
    },
  });

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <CityInput form={form} name="origin" label="From" />
      <CityInput form={form} name="destination" label="To" />
      <TextField label="First day" type="date" min={today()} error={errors.startDate?.message} {...startDate} />
      <TextField
        label="Last day"
        type="date"
        min={start || today()}
        error={errors.endDate?.message}
        hint={start && end >= start ? plural(countDays(start, end), 'day') : undefined}
        {...register('endDate')}
      />
    </div>
  );
}

function PeopleAndBudget({ form: { register, formState: { errors } } }: PartProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField
        label="Number of people"
        inputMode="numeric"
        autoComplete="off"
        error={errors.travelers?.message}
        {...register('travelers')}
      />
      <MoneyField
        label="Total budget (₹)"
        hint="For everyone, for the whole trip."
        error={errors.budget?.message}
        {...register('budget')}
      />
    </div>
  );
}

function Preferences({ form: { register } }: PartProps) {
  return (
    <div className="grid gap-6">
      <ChoiceGroup label="Travel style">
        {TRAVEL_STYLES.map((style) => (
          <Choice key={style} value={style} {...register('travelStyle')}>{style}</Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup label="Interests (choose any)">
        {INTERESTS.map((interest) => (
          <Choice key={interest} type="checkbox" value={interest} {...register('interests')}>{interest}</Choice>
        ))}
      </ChoiceGroup>
    </div>
  );
}

const PARTS: { title: string; fields: Path<TripDraft>[]; Part: (props: PartProps) => React.JSX.Element }[] = [
  { title: 'Where and when', fields: ['origin', 'destination', 'startDate', 'endDate'], Part: WhereAndWhen },
  { title: 'People and budget', fields: ['travelers', 'budget'], Part: PeopleAndBudget },
  { title: 'What you like', fields: ['travelStyle', 'interests'], Part: Preferences },
];
const ALL_FIELDS = PARTS.flatMap((part) => part.fields);

const useTripForm = (defaultValues: TripDraft) =>
  useForm<TripDraft, unknown, TripInput>({ resolver: zodResolver(tripSchema(defaultValues.startDate)), defaultValues });

const RootError = ({ form }: { form: Form }) =>
  form.formState.errors.root ? <Notice tone="danger">{form.formState.errors.root.message}</Notice> : null;

type TripFormProps = { draft: TripDraft; submitLabel: string; onSave: (trip: TripInput) => Promise<unknown> };

/** Everything on one page, for changing a trip. */
export function TripForm({ draft, submitLabel, onSave }: TripFormProps) {
  const form = useTripForm(draft);
  const submit = form.handleSubmit((trip) =>
    onSave(trip).then(undefined, (error) => showServerError(error, ALL_FIELDS, form.setError))
  );
  return (
    <form onSubmit={submit} noValidate className="grid gap-8">
      {PARTS.map(({ title, Part }) => <Part key={title} form={form} />)}
      <RootError form={form} />
      <Button type="submit" loading={form.formState.isSubmitting} className="sm:justify-self-start">{submitLabel}</Button>
    </form>
  );
}

/** Three short steps, for a new trip. The step is in the URL, so the phone's back button goes one step back. */
export function TripSteps({ draft, submitLabel, onSave, suggestedDays }: TripFormProps & { suggestedDays?: number }) {
  const form = useTripForm(draft);
  const [params, setParams] = useSearchParams();
  const [reached, setReached] = useState(0);
  // After a refresh the form is empty again, so a later step in the URL must not be trusted.
  const step = Math.min(Math.max(Number(params.get('step')) - 1 || 0, 0), reached);
  const { title, fields, Part } = PARTS[step]!;
  const isLast = step === PARTS.length - 1;

  const goTo = (next: number) => {
    setReached((current) => Math.max(current, next));
    setParams((current) => {
      current.set('step', String(next + 1));
      return current;
    });
  };

  const save = form.handleSubmit((trip) =>
    onSave(trip).then(undefined, (error) => {
      showServerError(error, ALL_FIELDS, form.setError);
      const broken = PARTS.findIndex((part) => part.fields.some((field) => form.getFieldState(field).error));
      if (broken >= 0) goTo(broken);
    })
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isLast) return save(event);
    if (await form.trigger(fields, { shouldFocus: true })) goTo(step + 1);
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-8">
      <div key={title}>
        <p className="text-sm text-muted">Step {step + 1} of {PARTS.length}</p>
        <h2
          tabIndex={-1}
          // Moves screen readers and the keyboard to the new step, but not on the first visit.
          ref={(heading) => { if (reached > 0) heading?.focus(); }}
          className="mt-1 font-heading text-2xl font-semibold outline-none"
        >
          {title}
        </h2>
      </div>
      <Part form={form} suggestedDays={suggestedDays} />
      <RootError form={form} />
      <div className="flex gap-3">
        {step > 0 && <Button variant="secondary" onClick={() => goTo(step - 1)}>Back</Button>}
        <Button type="submit" loading={form.formState.isSubmitting} className="flex-1 sm:flex-none">
          {isLast ? submitLabel : 'Next'}
        </Button>
      </div>
    </form>
  );
}
