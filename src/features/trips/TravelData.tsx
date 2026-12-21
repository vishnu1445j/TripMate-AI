import { useQueries } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { PageError, PageLoading } from '@/components/ui/PageState';
import { expensesQuery } from '@/features/expenses/data';
import { tripsQuery } from './data';

/** Loads trips and expenses once for every page inside it, so the pages never handle loading or errors. */
export function TravelData({ children = <Outlet /> }: { children?: ReactNode }) {
  const queries = useQueries({ queries: [tripsQuery, expensesQuery] });
  const error = queries.find((query) => query.error)?.error;
  const retry = () => queries.forEach((query) => query.error && query.refetch());

  if (queries.every((query) => query.data)) {
    return (
      <>
        {error && (
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-3 px-5 pt-4">
            <Notice tone="danger">These numbers may be out of date. {error.message}</Notice>
            <Button variant="secondary" onClick={retry}>Try again</Button>
          </div>
        )}
        {children}
      </>
    );
  }
  if (error) return <PageError error={error} onRetry={retry} />;
  return <PageLoading label="Loading your trips" />;
}
