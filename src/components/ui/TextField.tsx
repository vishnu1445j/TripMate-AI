import { useId, useState, type ComponentProps, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';

type TextFieldProps = ComponentProps<'input'> & {
  label: string;
  error?: string;
  hint?: string;
  /** A control placed inside the field, on the right. */
  trailing?: ReactNode;
};

export function TextField({ label, error, hint, trailing, className, ...props }: TextFieldProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ?? hint;

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? noteId : undefined}
          className={cn(
            'h-12 w-full rounded-xl border border-control bg-surface px-3.5 text-base text-text transition-colors',
            'hover:border-primary aria-invalid:border-danger',
            trailing && 'pr-13',
            className
          )}
          {...props}
        />
        {trailing}
      </div>
      {note && <p id={noteId} className={cn('text-sm', error ? 'text-danger' : 'text-muted')}>{note}</p>}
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
