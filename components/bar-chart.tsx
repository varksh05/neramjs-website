import { cn } from '@/lib/cn';

export interface Bar {
  label: string;
  value: number;
  /** Drawn in the brand colour; the others are grey. */
  highlight?: boolean;
  /** Extra text after the value, e.g. "with recur". */
  note?: string;
}

/**
 * A horizontal bar chart for docs pages, with no chart library: bars are plain elements scaled to the
 * largest value, so it renders on the server, works in light and dark mode, and reads as a list to
 * screen readers.
 */
export function BarChart({
  title,
  unit,
  bars,
  lowerIsBetter = false,
  digits = 1,
  caption,
  worse,
}: {
  title: string;
  unit: string;
  bars: Bar[];
  lowerIsBetter?: boolean;
  digits?: number;
  caption?: string;
  /** How a worse bar compares, for screen readers: "slower", "larger"… */
  worse?: string;
}) {
  const max = Math.max(...bars.map((b) => b.value));
  const best = lowerIsBetter ? Math.min(...bars.map((b) => b.value)) : max;
  const fmt = (v: number) => v.toLocaleString('en', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return (
    <figure className="not-prose my-6 rounded-xl border bg-fd-card p-4">
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium text-fd-foreground">{title}</span>
        <span className="text-xs text-fd-muted-foreground">
          {unit} · {lowerIsBetter ? 'lower is better' : 'higher is better'}
        </span>
      </figcaption>
      <ul className="flex flex-col gap-2.5">
        {bars.map((bar) => {
          const ratio = lowerIsBetter ? bar.value / best : best / bar.value;
          const times = ratio >= 1.05 ? `${ratio < 10 ? ratio.toFixed(1) : Math.round(ratio)}× ${worse ?? (lowerIsBetter ? 'slower' : 'lower')}` : null;
          return (
            <li key={bar.label} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr]">
              <span className={cn('truncate', bar.highlight ? 'font-medium text-fd-foreground' : 'text-fd-muted-foreground')}>
                {bar.label}
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn('h-5 shrink-0 rounded-sm', bar.highlight ? 'bg-fd-primary' : 'bg-fd-muted-foreground/35')}
                  style={{ width: `max(2px, calc((100% - 9rem) * ${bar.value / max}))` }}
                />
                <span className="whitespace-nowrap tabular-nums text-fd-foreground">
                  {fmt(bar.value)} {unit}
                  {bar.note && <span className="text-fd-muted-foreground"> {bar.note}</span>}
                  {times && <span className="sr-only">, {times} than the best</span>}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {caption && <p className="mt-3 text-xs text-fd-muted-foreground">{caption}</p>}
    </figure>
  );
}
