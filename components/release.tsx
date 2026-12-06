import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { cn } from '@/lib/cn';

const npmVersionUrl = (name: string, version: string) => `https://www.npmjs.com/package/${name}/v/${version}`;

/** 2026-12-06 → 6 Dec 2026, the same in every time zone. */
function showDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

type Tone = 'brand' | 'red' | 'amber' | 'green' | 'muted';

function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium leading-4',
        tone === 'brand' && 'bg-fd-primary/12 text-fd-primary',
        tone === 'red' && 'bg-red-500/12 text-red-700 dark:text-red-400',
        tone === 'amber' && 'bg-amber-500/15 text-amber-700 dark:text-amber-400',
        tone === 'green' && 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400',
        tone === 'muted' && 'bg-fd-muted text-fd-muted-foreground',
      )}
    >
      {children}
    </span>
  );
}

function LinkButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium text-fd-muted-foreground transition-colors hover:border-fd-primary/40 hover:text-fd-foreground"
    >
      {children}
      <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3.5" />
    </a>
  );
}

/** The row at the top of a changelog page: the latest release, and where the full history lives. */
export function ReleaseSummary({
  name,
  docs,
  latest,
  date,
  count,
  source,
}: {
  name: string;
  docs: string;
  latest?: string;
  date?: string;
  count: number;
  source: string;
}) {
  return (
    <div className="not-prose mb-10 mt-0 flex flex-wrap items-center gap-x-6 gap-y-3 border-b pb-5">
      <div className="flex items-baseline gap-3">
        <span className="text-xs font-medium uppercase tracking-wider text-fd-muted-foreground">Latest</span>
        <span className="font-mono text-lg font-semibold text-fd-foreground">{latest ?? '—'}</span>
        {date ? <span className="text-sm text-fd-muted-foreground">{showDate(date)}</span> : null}
      </div>
      <span className="text-sm text-fd-muted-foreground">
        {count} {count === 1 ? 'release' : 'releases'}
        {latest && docs !== latest ? (
          <>
            {' · these docs are for '}
            <span className="font-mono text-fd-foreground">{docs}</span>
          </>
        ) : null}
      </span>
      <div className="ms-auto flex gap-2">
        <LinkButton href={source}>GitHub</LinkButton>
        <LinkButton href={`https://www.npmjs.com/package/${name}?activeTab=versions`}>npm</LinkButton>
      </div>
    </div>
  );
}

/**
 * One release on a changelog page: date, badges and npm link on the left, the notes (starting with the `## version`
 * heading, so it's in the table of contents) on the right, joined to the next release by a line.
 */
export function Release({
  name,
  version,
  date,
  unreleased,
  latest,
  breaking,
  noCode,
  first,
  children,
}: {
  name: string;
  version: string;
  date?: string;
  unreleased?: boolean;
  latest?: boolean;
  breaking?: boolean;
  noCode?: boolean;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="relative grid gap-x-8 pb-10 ps-6 last:pb-2 md:grid-cols-[8rem_minmax(0,1fr)] md:ps-0">
      {/* the line, and a dot for this release */}
      <span aria-hidden className="absolute inset-y-0 start-[5px] w-px bg-fd-border md:start-[calc(8rem+1rem)]" />
      <span
        aria-hidden
        className={cn(
          'absolute top-[0.55rem] start-0 size-[11px] rounded-full border-2 bg-fd-background md:start-[calc(8rem+1rem-5px)]',
          latest || unreleased ? 'border-fd-primary bg-fd-primary' : 'border-fd-border',
        )}
      />
      <div className="not-prose mb-2 flex flex-wrap items-center gap-1.5 md:mb-0 md:flex-col md:items-end md:gap-2 md:pt-1.5 md:text-right">
        {date ? (
          <time dateTime={date} className="text-sm font-medium text-fd-foreground md:w-full">
            {showDate(date)}
          </time>
        ) : null}
        {unreleased ? <Badge tone="amber">Unreleased</Badge> : null}
        {latest ? <Badge tone="brand">Latest</Badge> : null}
        {first ? <Badge tone="green">First release</Badge> : null}
        {breaking ? <Badge tone="red">Breaking</Badge> : null}
        {noCode ? <Badge tone="muted">No code changes</Badge> : null}
        {date ? (
          <a
            href={npmVersionUrl(name, version)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-0.5 text-xs text-fd-muted-foreground hover:text-fd-primary"
          >
            npm
            <HugeiconsIcon icon={ArrowUpRight01Icon} className="size-3" />
          </a>
        ) : null}
      </div>
      <div className="min-w-0 md:ps-8 [&>h2:first-child]:mt-0 [&>h2:first-child]:mb-2 [&>h2:first-child]:font-mono [&>h2:first-child]:text-xl">
        {children}
      </div>
    </section>
  );
}
