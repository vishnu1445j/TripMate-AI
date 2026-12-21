import type { ReactNode } from 'react';
import { Button } from './Button';
import { Spinner } from './Spinner';

/** Fills the page when there is nothing else to show: empty, missing or broken. */
export function PageMessage({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[60dvh] max-w-md content-center justify-items-start gap-3 px-5">
      <h1 className="font-heading text-3xl font-semibold">{title}</h1>
      <p className="text-muted">{children}</p>
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function PageLoading({ label }: { label: string }) {
  return (
    <div role="status" className="flex min-h-[60dvh] items-center justify-center gap-3 text-muted">
      <Spinner />
      {label}…
    </div>
  );
}

export function PageError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <PageMessage title="This page did not load" action={<Button onClick={onRetry}>Try again</Button>}>
      {error.message}
    </PageMessage>
  );
}
