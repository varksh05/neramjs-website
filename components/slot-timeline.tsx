import { cn } from '@/lib/cn';

type Row = { label: string; note?: string; slots: [string, string][] };

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Puts each slot in the first lane where it doesn't overlap the slot before it, so overlapping slots stack. */
function lanes(slots: [string, string][]) {
  const ends: number[] = [];
  return slots.map(([s, e]) => {
    let lane = ends.findIndex((end) => end <= minutes(s));
    if (lane === -1) lane = ends.length;
    ends[lane] = minutes(e);
    return lane;
  });
}

/**
 * A timeline of one opening window and the slots laid out in it, one row per setting. Pass the slots the engine
 * really gives (the page checks them in a code block next to it), so the picture can't drift from the library.
 * Overlapping slots stack in lanes; the space between one slot's end and the next one's start is drawn as a gap.
 */
export function SlotTimeline({ from, to, rows, caption }: { from: string; to: string; rows: Row[]; caption?: string }) {
  const start = minutes(from);
  const span = minutes(to) - start;
  const pct = (t: string) => `${((minutes(t) - start) / span) * 100}%`;
  const ticks: string[] = [];
  for (let m = start; m <= start + span; m += 30)
    ticks.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);

  return (
    <figure className="not-prose my-6 rounded-xl border bg-fd-card p-4">
      <div className="flex flex-col gap-5">
        {rows.map((row) => {
          const lane = lanes(row.slots);
          const count = Math.max(...lane) + 1;
          const gaps = row.slots.slice(1).flatMap(([s], i) => {
            const end = row.slots[i][1];
            return lane[i] === lane[i + 1] && minutes(s) > minutes(end) ? [[end, s] as [string, string]] : [];
          });
          return (
            <div key={row.label}>
              <div className="mb-1.5 flex flex-wrap items-baseline gap-x-2 text-sm">
                <code className="font-medium text-fd-foreground">{row.label}</code>
                {row.note && <span className="text-xs text-fd-muted-foreground">{row.note}</span>}
              </div>
              <div
                className="relative rounded-md border border-dashed bg-fd-background"
                style={{ height: `${count * 1.75 + 0.5}rem` }}
                aria-hidden
              >
                {gaps.map(([s, e]) => (
                  <div
                    key={`gap-${s}`}
                    className="absolute inset-y-1 flex items-center justify-center rounded-sm text-[10px] text-fd-muted-foreground"
                    style={{
                      left: pct(s),
                      width: `calc(${pct(e)} - ${pct(s)})`,
                      backgroundImage:
                        'repeating-linear-gradient(135deg, transparent 0 4px, color-mix(in oklab, currentColor 25%, transparent) 4px 5px)',
                    }}
                  >
                    gap
                  </div>
                ))}
                {row.slots.map(([s, e], i) => (
                  <div
                    key={`${s}-${i}`}
                    className={cn(
                      'absolute flex h-6 items-center overflow-hidden rounded-sm border px-1.5 text-[11px] font-medium',
                      'border-fd-primary/40 bg-fd-primary/15 text-fd-foreground',
                    )}
                    style={{ left: pct(s), width: `calc(${pct(e)} - ${pct(s)} - 2px)`, top: `${lane[i] * 1.75 + 0.25}rem` }}
                  >
                    {s}
                  </div>
                ))}
              </div>
              <p className="sr-only">
                {row.label}: slots {row.slots.map(([s, e]) => `${s} to ${e}`).join(', ')}.
              </p>
            </div>
          );
        })}
        <div className="relative h-4 text-[10px] text-fd-muted-foreground" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full" style={{ left: pct(t) }}>
              {t}
            </span>
          ))}
        </div>
      </div>
      {caption && <figcaption className="mt-3 text-sm text-fd-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
