import { ChartColumn, House, LogOut, Map, Moon, Plus, ReceiptIndianRupee, Sun, UserRound } from 'lucide-react';
import { Fragment } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { Notice } from '@/components/ui/Notice';
import { useSession, useSignOut } from '@/features/auth/session';
import { useExpenseLink } from '@/features/expenses/dialogLink';
import { ExpenseDialog } from '@/features/expenses/ExpenseDialog';
import { cn } from '@/lib/cn';
import { useTheme } from '@/lib/theme';

const LINKS = [
  // On phones the house is at the top: the bar at the bottom is full.
  { to: '/', label: 'Home', icon: House, desktopOnly: true },
  { to: '/trips', label: 'Trips', icon: Map },
  { to: '/expenses', label: 'Expenses', icon: ReceiptIndianRupee },
  { to: '/reports', label: 'Reports', icon: ChartColumn },
  { to: '/profile', label: 'Profile', icon: UserRound },
];

const PHONE_LINKS_BEFORE_PLUS = 3; // Home (hidden), Trips and Expenses.

const iconButton = 'grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-secondary hover:text-text';

function ThemeButton() {
  const { theme, toggle } = useTheme();
  const Icon = theme === 'dark' ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? 'Use light theme' : 'Use dark theme'}
      className={iconButton}
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}

export function AppLayout() {
  const { data } = useSession();
  const signOut = useSignOut();
  const addExpense = useExpenseLink()('new');
  const signOutButton = (
    <button
      type="button"
      onClick={() => signOut.mutate()}
      disabled={signOut.isPending}
      aria-label="Sign out"
      className={iconButton}
    >
      <LogOut size={20} aria-hidden="true" />
    </button>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-3 text-on-primary focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="flex items-center gap-1 px-5 pt-3 lg:hidden">
        <div className="mr-auto"><Logo /></div>
        <Link to="/" aria-label="Home" className={iconButton}><House size={20} aria-hidden="true" /></Link>
        <ThemeButton />
        {signOutButton}
      </header>

      {/* One list of links: a bar at the bottom on phones, a column on the left on desktop. */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]',
          'lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-t-0 lg:border-r lg:p-4'
        )}
      >
        <div className="mb-6 hidden px-2 lg:block">
          <Logo />
        </div>
        <ButtonLink {...addExpense} className="mb-4 hidden lg:inline-flex">
          <Plus size={20} aria-hidden="true" />
          Add expense
        </ButtonLink>
        <nav aria-label="Main">
          <ul className="grid grid-cols-5 lg:grid-cols-1 lg:gap-1">
            {LINKS.map(({ to, label, icon: Icon, desktopOnly }, index) => (
              <Fragment key={to}>
                {index === PHONE_LINKS_BEFORE_PLUS && (
                  // In the middle on phones, where the thumb is.
                  <li className="grid place-items-center lg:hidden">
                    <Link
                      {...addExpense}
                      aria-label="Add expense"
                      className="grid size-12 place-items-center rounded-full bg-primary text-on-primary transition active:scale-95"
                    >
                      <Plus size={26} aria-hidden="true" />
                    </Link>
                  </li>
                )}
                <li className={cn(desktopOnly && 'max-lg:hidden')}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-15 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors',
                        'lg:min-h-11 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-base',
                        isActive ? 'text-primary lg:bg-secondary lg:text-text' : 'text-muted hover:text-text'
                      )
                    }
                  >
                    <Icon size={20} aria-hidden="true" />
                    {label}
                  </NavLink>
                </li>
              </Fragment>
            ))}
          </ul>
        </nav>
        <div className="mt-auto hidden items-center border-t border-line pt-4 lg:flex">
          <p className="min-w-0 flex-1 truncate px-2 text-sm font-medium">{data?.user?.name}</p>
          <ThemeButton />
          {signOutButton}
        </div>
      </div>

      <main id="content" tabIndex={-1} className="min-w-0 pb-24 outline-none lg:pb-10">
        {signOut.error && (
          <div className="px-5 pt-4">
            <Notice tone="danger">You are still signed in. {signOut.error.message}</Notice>
          </div>
        )}
        <Outlet />
      </main>
      <ExpenseDialog />
    </div>
  );
}
