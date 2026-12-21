import { useQuery, type UseQueryOptions } from '@tanstack/react-query';
import { ExternalLink } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Notice } from '@/components/ui/Notice';
import { Spinner } from '@/components/ui/Spinner';
import { rupees } from '@/lib/money';
import type { Seller } from './data';

const row =
  'flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-control bg-surface px-4 py-2.5 text-left transition hover:bg-secondary active:scale-[0.99]';

function SellerRow({ name, price, detail, url, form }: Seller) {
  const content = (
    <>
      <span className="min-w-0">
        <span className="block font-semibold break-words">{name}</span>
        {detail && <span className="block text-sm text-muted">{detail}</span>}
        <span className="sr-only"> (opens in a new tab)</span>
      </span>
      <span className="flex shrink-0 items-center gap-3 font-semibold tabular-nums">
        {price !== null && rupees(price)}
        <ExternalLink size={16} aria-hidden="true" className="text-muted" />
      </span>
    </>
  );
  if (url) return <a href={url} target="_blank" rel="noreferrer" className={row}>{content}</a>;
  return (
    <form method="post" action={form?.url} target="_blank" rel="noopener">
      {Object.entries(form?.fields ?? {}).map(([field, value]) => (
        <input key={field} type="hidden" name={field} value={value} />
      ))}
      <button type="submit" className={row}>{content}</button>
    </form>
  );
}

type SellersDialogProps = {
  title: string;
  /** What is being booked. */
  children: ReactNode;
  priceNote: string;
  query: UseQueryOptions<{ sellers: Seller[] }>;
  /** Where to go when nobody sells it any more. */
  fallback: { label: string; url: string };
  onClose: () => void;
};

/** The sites that sell one flight or hotel room. A click opens exactly that one, ready to book. */
export function SellersDialog({ title, children, priceNote, query, fallback, onClose }: SellersDialogProps) {
  const { data, error, refetch, isFetching } = useQuery(query);
  const other = <SellerRow name={fallback.label} price={null} url={fallback.url} />;

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="grid gap-5">
        <div className="text-muted">{children}</div>
        {data ? (
          data.sellers.length > 0 ? (
            <>
              <ul className="grid gap-2">
                {data.sellers.map((seller, index) => <li key={index}><SellerRow {...seller} /></li>)}
              </ul>
              <p className="text-sm text-muted">{priceNote} The price can still change on the booking site.</p>
            </>
          ) : (
            <>
              <Notice>No site gives a direct link for this one right now.</Notice>
              {other}
            </>
          )
        ) : error ? (
          <>
            <Notice tone="danger">{error.message}</Notice>
            <Button loading={isFetching} onClick={() => refetch()}>Try again</Button>
            {other}
          </>
        ) : (
          <p role="status" className="flex items-center gap-3 text-muted"><Spinner /> Looking for places to book…</p>
        )}
      </div>
    </Dialog>
  );
}
