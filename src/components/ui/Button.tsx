import type { ComponentProps } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { Spinner } from './Spinner';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong',
  secondary: 'border border-control bg-surface text-text hover:bg-secondary',
  danger: 'border border-danger text-danger hover:bg-danger-soft',
};

type Look = { variant?: keyof typeof variants; className?: string };

const look = ({ variant = 'primary', className }: Look) =>
  cn(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 font-semibold transition active:scale-[0.98]',
    'disabled:pointer-events-none disabled:opacity-60',
    variants[variant],
    className
  );

type ButtonProps = ComponentProps<'button'> & Look & { loading?: boolean };

export function Button({ variant, loading = false, className, children, disabled, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={look({ variant, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'className'> & Look;

export function ButtonLink({ variant, className, ...props }: ButtonLinkProps) {
  return <Link className={look({ variant, className })} {...props} />;
}
