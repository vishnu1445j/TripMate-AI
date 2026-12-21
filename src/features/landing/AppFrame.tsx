import { Meter } from '@/components/ui/Meter';
import { rupees } from '@/lib/money';
import { TODAY } from './sample';

/** The trip screen of the app with an example trip in it. */
export function AppFrame() {
  return (
    <div className="w-full max-w-md rounded-2xl bg-surface p-5 text-text shadow-2xl shadow-black/30 sm:p-6">
      <p className="text-sm text-muted">Example trip</p>
      <p className="mt-1 font-heading text-3xl font-semibold">Udaipur</p>
      <p className="text-muted">From Ahmedabad, day 2 of 3</p>

      <p className="mt-5 font-heading text-3xl leading-tight sm:text-4xl font-semibold tabular-nums">
        {rupees(8450)} <span className="font-normal text-muted">left to spend</span>
      </p>
      <div className="mt-3 mb-2"><Meter value={11550} max={20000} delay={500} /></div>
      <p className="text-sm text-muted tabular-nums">{rupees(11550)} spent of {rupees(20000)}. That leaves {rupees(4225)} a day.</p>

      <p className="mt-6 border-t border-line pt-4 font-semibold">Today</p>
      <ul className="mt-2 grid gap-2.5">
        {TODAY.map(({ time, name }) => (
          <li key={name} className="grid grid-cols-[4.75rem_1fr] tabular-nums">
            <span className="text-muted">{time}</span>
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
