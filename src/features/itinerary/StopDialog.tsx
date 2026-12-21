import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Choice, ChoiceGroup, SelectField, TextArea, TextField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { showServerError } from '@/lib/formErrors';
import { DAY_PARTS, placeStop, removeStop, useSaveDays, type Day, type StopPosition } from './data';

const schema = z.object({
  place: z.string().trim().min(1, 'Enter a place or something to do.').max(120, 'Use at most 120 characters.'),
  time: z.enum(DAY_PARTS),
  note: z.string().trim().max(400, 'Use at most 400 characters.'),
  day: z.string().transform(Number),
});

type StopDialogProps = {
  tripId: string;
  days: Day[];
  dayLabels: string[];
  /** Without an index this adds a new stop. */
  position: StopPosition;
  onClose: () => void;
};

export function StopDialog({ tripId, days, dayLabels, position, onClose }: StopDialogProps) {
  const stop = position.index === undefined ? undefined : days[position.day]?.stops[position.index];
  const save = useSaveDays(tripId, onClose);
  const remove = useSaveDays(tripId, onClose);
  const { register, handleSubmit, setError, setFocus, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      place: stop?.place ?? '',
      time: stop?.time ?? 'morning',
      note: stop?.note ?? '',
      day: String(position.day),
    },
  });
  const { errors, isSubmitting } = formState;
  useEffect(() => setFocus('place'), [setFocus]);

  const submit = handleSubmit(({ day, ...changed }) =>
    save.mutateAsync(placeStop(days, position, changed, day)).then(undefined, (error) => showServerError(error, [], setError))
  );

  return (
    <Dialog title={stop ? 'Edit stop' : 'Add a stop'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Place or activity" autoComplete="off" error={errors.place?.message} {...register('place')} />
        <SelectField label="Day" {...register('day')}>
          {dayLabels.map((label, index) => <option key={label} value={index}>{label}</option>)}
        </SelectField>
        <ChoiceGroup label="Time of day">
          {DAY_PARTS.map((part) => (
            <Choice key={part} value={part} {...register('time')}><span className="capitalize">{part}</span></Choice>
          ))}
        </ChoiceGroup>
        <TextArea label="Note (optional)" error={errors.note?.message} {...register('note')} />
        {(errors.root ?? remove.error) && (
          <Notice tone="danger">{errors.root?.message ?? remove.error?.message}</Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" loading={isSubmitting} disabled={remove.isPending} className="flex-1">
            {stop ? 'Save changes' : 'Add stop'}
          </Button>
          {stop && (
            <Button
              variant="danger"
              loading={remove.isPending}
              disabled={isSubmitting}
              onClick={() => remove.mutate(removeStop(days, position))}
            >
              Remove
            </Button>
          )}
        </div>
      </form>
    </Dialog>
  );
}
