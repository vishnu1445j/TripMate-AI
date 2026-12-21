import { cn } from '@/lib/cn';

type MeterProps = {
  value: number;
  max: number;
  onDark?: boolean;
  /** Milliseconds to wait before the bar grows. Leave out for a bar that does not move. */
  delay?: number;
};

/** A bar for "spent of planned". The numbers must be in text next to it, so screen readers skip the bar. */
export function Meter({ value, max, onDark = false, delay }: MeterProps) {
  const filled = max > 0 ? Math.min(value / max, 1) : Number(value > 0);
  const over = value > max;
  return (
    <div aria-hidden="true" className={cn('h-2 overflow-hidden rounded-full', onDark ? 'bg-white/15' : 'bg-line')}>
      <div
        className={cn(
          'h-full origin-left rounded-full',
          onDark ? 'bg-[#f2a31b]' : 'bg-primary',
          over && (onDark ? 'bg-[#ff9c92]' : 'bg-danger'),
          delay !== undefined && 'animate-grow'
        )}
        style={{ width: `${filled * 100}%`, animationDelay: `${delay ?? 0}ms` }}
      />
    </div>
  );
}
