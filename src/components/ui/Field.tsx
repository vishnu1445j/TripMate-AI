import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { ChevronDown, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

type FieldProps = { label: string; error?: string; hint?: string };

const control =
  'h-12 w-full rounded-xl border border-control bg-surface px-3.5 text-base text-text transition-colors hover:border-primary aria-invalid:border-danger';

const Note = ({ id, error, hint }: { id: string; error?: string; hint?: string }) =>
  (error ?? hint) ? (
    <p id={id} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>{error ?? hint}</p>
  ) : null;

/** Ties the label and the note to the control, so screen readers announce both. */
function useFieldIds({ error, hint }: FieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  return {
    id,
    noteId,
    aria: { 'aria-invalid': error ? true : undefined, 'aria-describedby': (error ?? hint) ? noteId : undefined },
  };
}

type TextFieldProps = ComponentProps<'input'> &
  FieldProps & {
    /** A control placed inside the field, on the right. */
    trailing?: ReactNode;
  };

export function TextField({ label, error, hint, trailing, className, ...props }: TextFieldProps) {
  const { id, noteId, aria } = useFieldIds({ label, error, hint });
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <input id={id} {...aria} className={cn(control, trailing && 'pr-13', className)} {...props} />
        {trailing}
      </div>
      <Note id={noteId} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({ label, error, hint, className, ...props }: ComponentProps<'textarea'> & FieldProps) {
  const { id, noteId, aria } = useFieldIds({ label, error, hint });
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <textarea id={id} {...aria} rows={3} className={cn(control, 'h-auto resize-y py-3', className)} {...props} />
      <Note id={noteId} error={error} hint={hint} />
    </div>
  );
}

export function PasswordField(props: Omit<TextFieldProps, 'type' | 'trailing'>) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl text-muted hover:text-text"
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      }
    />
  );
}

/** Rupees typed as text, so "1,500" works and the scroll wheel never changes an amount. */
export const MoneyField = ({ className, ...props }: Omit<TextFieldProps, 'type'>) => (
  <TextField inputMode="decimal" autoComplete="off" className={cn('tabular-nums', className)} {...props} />
);

export function SelectField({ label, error, hint, className, ...props }: ComponentProps<'select'> & FieldProps) {
  const { id, noteId, aria } = useFieldIds({ label, error, hint });
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <select id={id} {...aria} className={cn(control, 'appearance-none truncate pr-11', className)} {...props} />
        <ChevronDown
          size={20}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted"
        />
      </div>
      <Note id={noteId} error={error} hint={hint} />
    </div>
  );
}

export function ChoiceGroup({ label, error, children }: FieldProps & { children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error && <p className="mt-1.5 text-sm text-danger">{error}</p>}
    </fieldset>
  );
}

/** One option in a ChoiceGroup: a real radio button or checkbox that looks like a chip. */
export function Choice({ children, type = 'radio', ...props }: ComponentProps<'input'>) {
  return (
    <label
      className={cn(
        'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-control bg-surface px-3.5',
        'transition-colors hover:border-primary has-checked:border-primary has-checked:bg-secondary has-checked:font-semibold',
        'has-checked:inset-ring has-checked:inset-ring-primary',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary'
      )}
    >
      <input type={type} className="sr-only" {...props} />
      {children}
    </label>
  );
}
