import { Link } from 'react-router-dom';

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} translate="no" className="inline-flex min-h-11 items-center gap-2.5 self-start rounded-lg font-heading text-xl font-bold">
      <img src="/favicon.svg" alt="" width={32} height={32} />
      TripMate
    </Link>
  );
}
