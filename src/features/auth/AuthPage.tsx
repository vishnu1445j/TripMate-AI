import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';

type AuthPageProps = {
  title: string;
  intro: string;
  children: ReactNode;
  other: { question: string; label: string; to: string };
};

/** The frame that login, signup and the password pages share. The link keeps ?next= so the user still lands where they wanted. */
export function AuthPage({ title, intro, children, other }: AuthPageProps) {
  const { search } = useLocation();
  return (
    <>
      <title>{`${title} | TripMate`}</title>
      <div>
        <h1 className="font-heading text-4xl font-semibold">{title}</h1>
        <p className="mt-2 text-muted">{intro}</p>
      </div>
      {children}
      <p className="text-muted">
        {other.question}{' '}
        <Link
          to={other.to + search}
          className="inline-block py-2.5 font-semibold text-primary underline underline-offset-4 hover:text-primary-strong"
        >
          {other.label}
        </Link>
      </p>
    </>
  );
}
