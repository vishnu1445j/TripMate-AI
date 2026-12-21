import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { useSession } from '@/features/auth/session';
import { rupees } from '@/lib/money';
import { AppFrame } from './AppFrame';
import { Hills } from './Hills';
import { DAYS, FARES } from './sample';
import { SpendingDemo } from './SpendingDemo';

const wrap = 'mx-auto w-full max-w-6xl px-5 sm:px-8';
const title = 'font-heading text-4xl leading-[1.1] font-semibold sm:text-5xl';
const onDark = 'bg-white text-[#00343f] hover:bg-[#dceff4] focus-visible:outline-white';
const darkLink = 'inline-flex min-h-11 items-center rounded-lg px-3 font-semibold hover:underline underline-offset-4 focus-visible:outline-white';

const CITIES = ['Goa', 'Jaipur', 'Manali', 'Udaipur', 'Varanasi', 'Munnar'];
/** Signup sends people on to the new trip. Someone who is signed in goes there directly. */
const tripTo = (city: string) => `/signup?${new URLSearchParams({ next: `/trips/new?destination=${city}` })}`;

const ANSWERS = [
  {
    question: 'What does it cost?',
    answer: 'Nothing. There is no paid plan, and you are never asked for a card.',
  },
  {
    question: 'Can I book tickets here?',
    answer:
      'You compare here and book on redBus, ConfirmTkt, Google Flights or Booking.com. The link opens your route and date there, and you pay on that site.',
  },
  {
    question: 'Are the bus and train fares exact?',
    answer:
      'No, they are estimates from the distance, and the app says so. Holidays and premium trains cost more. The booking site shows the exact fare.',
  },
  {
    question: 'Who can see my trips and expenses?',
    answer:
      'Only you. If you use the AI, the details of that trip go to Google Gemini to write the answer. You can delete your account with everything in it at any time.',
  },
];

function Split({ heading, text, children, flip }: { heading: string; text: string; children: ReactNode; flip?: boolean }) {
  return (
    <section className={`${wrap} grid items-center gap-x-16 gap-y-10 py-16 sm:py-24 lg:grid-cols-2`}>
      <div className={flip ? 'lg:order-2' : undefined}>
        <h2 className={title}>{heading}</h2>
        <p className="mt-5 max-w-prose text-lg text-muted">{text}</p>
      </div>
      {children}
    </section>
  );
}

export function LandingPage() {
  // Decides only what the buttons say. The page never waits for it.
  const signedIn = Boolean(useSession().data?.user);
  const start = signedIn ? { to: '/trips', label: 'Open my trips' } : { to: '/signup', label: 'Create free account' };

  return (
    <>
      <title>TripMate: trip planner and budget for travel in India</title>
      <a
        href="#content"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-3 text-on-primary focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="absolute inset-x-0 top-0 z-10 text-white">
        <div className={`${wrap} flex items-center justify-between gap-4 py-4`}>
          <Logo />
          {signedIn ? (
            <Link to="/trips" className={darkLink}>My trips</Link>
          ) : (
            <Link to="/login" className={darkLink}>Log in</Link>
          )}
        </div>
      </header>

      <main id="content" tabIndex={-1} className="outline-none">
        <section className="relative isolate overflow-hidden bg-[#00495a] text-white">
          <Hills className="absolute inset-x-0 bottom-0 -z-10 h-[26rem] w-full" />
          <div className={`${wrap} grid items-center gap-x-12 gap-y-12 pt-28 pb-20 lg:min-h-dvh lg:grid-cols-[1.1fr_1fr] lg:pt-20 lg:pb-16`}>
            <div className="animate-enter">
              <h1 className="max-w-xl font-heading text-5xl leading-[1.05] font-semibold sm:text-6xl xl:text-7xl">
                Plan your India trip and stay on budget
              </h1>
              <p className="mt-6 max-w-lg text-lg text-white/85">
                Plan each day, see what buses and trains usually cost, and track every rupee you spend on the way.
              </p>
              <ButtonLink to={start.to} className={`mt-8 ${onDark}`}>{start.label}</ButtonLink>
            </div>
            <div className="flex animate-enter justify-center [animation-delay:120ms] lg:justify-end"><AppFrame /></div>
          </div>
        </section>

        <Split
          heading="A plan for every day"
          text="Choose your cities, dates and what you like. The AI writes a first plan, and you change any stop. Or write the plan yourself, and see the weather for your days."
        >
          <ol className="grid gap-7">
            {DAYS.map(({ day, stops }) => (
              <li key={day} className="grid grid-cols-[4.5rem_1fr] border-t border-line pt-4">
                <h3 className="font-semibold text-primary">{day}</h3>
                <ul className="grid gap-1.5 text-lg">{stops.map((stop) => <li key={stop}>{stop}</li>)}</ul>
              </li>
            ))}
          </ol>
        </Split>

        <div className="bg-secondary">
          <Split
            flip
            heading="Bus, train or flight?"
            text="See what buses and trains usually cost on your route. Then one tap opens the booking site, also for flights, with your cities and date already filled in."
          >
            <div className="rounded-2xl bg-surface p-5 sm:p-7">
              <h3 className="font-heading text-2xl font-semibold">Ahmedabad to Udaipur</h3>
              <p className="text-muted">Estimate for each person</p>
              <dl className="mt-4 divide-y divide-line tabular-nums">
                {FARES.map(({ name, low, high }) => (
                  <div key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 py-3.5">
                    <dt>{name}</dt>
                    <dd className="text-lg font-semibold">{rupees(low)} to {rupees(high)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Split>
        </div>

        <section className="bg-[#00343f] text-white">
          <div className={`${wrap} grid items-center gap-x-16 gap-y-12 py-16 sm:py-24 lg:grid-cols-2`}>
            <div>
              <h2 className={title}>Know what is left after every expense</h2>
              <p className="mt-5 max-w-prose text-lg text-white/85">
                Add an expense in a few seconds, on your phone, while you wait for the change. TripMate adds it up and tells
                you how much you can still spend each day.
              </p>
            </div>
            <SpendingDemo />
          </div>
        </section>

        <section className={`${wrap} py-16 sm:py-24`}>
          <h2 className={title}>Before you sign up</h2>
          <dl className="mt-10 grid gap-x-16 gap-y-9 sm:grid-cols-2">
            {ANSWERS.map(({ question, answer }) => (
              <div key={question}>
                <dt className="text-lg font-semibold">{question}</dt>
                <dd className="mt-2 max-w-prose text-muted">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-line">
          <div className={`${wrap} py-16 sm:py-24`}>
            <h2 className={title}>Where are you going next?</h2>
            <ul className="mt-8 flex flex-wrap gap-3">
              {CITIES.map((city) => (
                <li key={city}>
                  <ButtonLink variant="secondary" to={tripTo(city)} className="text-lg">{city}</ButtonLink>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-muted">Or <Link to={start.to} className="inline-block py-2.5 font-semibold text-primary underline underline-offset-4">{signedIn ? 'open your trips' : 'create an account'}</Link> and choose any city.</p>
          </div>
        </section>

      </main>

      <footer className="border-t border-line">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-6`}>
          <Logo />
          <p className="text-sm text-muted">TripMate does not sell tickets and is not part of redBus, IRCTC, ConfirmTkt, Google or Booking.com.</p>
        </div>
      </footer>
    </>
  );
}
