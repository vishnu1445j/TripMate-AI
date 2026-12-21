import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { Spinner } from '@/components/ui/Spinner';
import { checkedText } from './times';

type PriceListProps<T extends { checkedAt: string }> = {
  query: UseQueryOptions<T>;
  loading: string;
  empty: string;
  note: (data: T) => string;
  items: (data: T) => ReactNode[];
  after?: (data: T) => ReactNode;
};

/** Prices from the server with all their states. */
export function PriceList<T extends { checkedAt: string }>({ query, loading, empty, note, items, after }: PriceListProps<T>) {
  const { data, error, refetch, isFetching } = useQuery(query);
  if (data) {
    const rows = items(data);
    if (rows.length === 0) return <Notice>{empty}</Notice>;
    return (
      <div>
        <p className="text-sm text-muted">{note(data)} {checkedText(data.checkedAt)}.</p>
        <ul className="mt-3 divide-y divide-line border-y border-line">{rows}</ul>
        {after?.(data)}
      </div>
    );
  }
  if (error) {
    return (
      <div className="grid justify-items-start gap-3">
        <Notice tone="danger">{error.message}</Notice>
        <Button variant="secondary" loading={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }
  return <p role="status" className="flex items-center gap-3 text-muted"><Spinner /> {loading}</p>;
}
