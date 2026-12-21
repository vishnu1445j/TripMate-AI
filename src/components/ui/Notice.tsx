import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type NoticeProps = { tone?: 'info' | 'danger'; children: ReactNode };

export function Notice({ tone = 'info', children }: NoticeProps) {
  return (
    <p
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('rounded-xl px-4 py-3 text-sm', tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-secondary')}
    >
      {children}
    </p>
  );
}
