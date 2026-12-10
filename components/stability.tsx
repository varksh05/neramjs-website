import Link from 'next/link';
import { cn } from '@/lib/cn';

type Level = 'stable' | 'established' | 'new';

/** Each package's stability label. The policy behind the labels is on /docs/stability: update both together. */
export const stability: Record<string, { name: string; version: string; level: Level }> = {
  neramjs: { name: 'neramjs', version: '0.5', level: 'stable' },
  recur: { name: '@neramjs/recur', version: '0.3', level: 'established' },
  cron: { name: '@neramjs/cron', version: '0.3', level: 'established' },
  slots: { name: '@neramjs/slots', version: '0.3', level: 'established' },
  calendar: { name: '@neramjs/calendar', version: '0.1', level: 'new' },
  ical: { name: '@neramjs/ical', version: '0.1', level: 'new' },
  natural: { name: '@neramjs/natural', version: '0.1', level: 'new' },
};

const LABELS: Record<Level, { text: string; detail: string; className: string }> = {
  stable: {
    text: 'Stable API, pre-1.0',
    detail: 'No breaking change expected before 1.0 without a migration path.',
    className: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  established: {
    text: 'Established, pre-1.0',
    detail: 'Follows a published standard; the API is settled.',
    className: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  new: {
    text: 'New',
    detail: 'The API can still change in 0.2.',
    className: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
};

/** A small stability badge for the top of a package's docs, linking to the policy. */
export function Stability({ pkg, compact }: { pkg: keyof typeof stability; compact?: boolean }) {
  const s = stability[pkg];
  const label = LABELS[s.level];
  return (
    <p className="not-prose my-0 flex flex-wrap items-center gap-2 text-sm text-fd-muted-foreground">
      <Link
        href="/docs/stability"
        className={cn('inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium', label.className)}
      >
        {label.text} · {s.version}
      </Link>
      {!compact && <span>{label.detail}</span>}
    </p>
  );
}
