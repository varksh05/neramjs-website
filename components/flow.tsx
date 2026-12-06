import { cn } from '@/lib/cn';

/** One box, or several boxes stacked in one column (things that happen side by side). */
export type FlowStep = string | { label: string; note?: string; muted?: boolean } | FlowStep[];

function Box({ step }: { step: Exclude<FlowStep, FlowStep[]> }) {
  const { label, note, muted } = typeof step === 'string' ? { label: step, note: undefined, muted: false } : step;
  return (
    <div
      className={cn(
        'rounded-lg border px-3 py-2 text-sm leading-snug',
        muted ? 'border-dashed bg-transparent text-fd-muted-foreground' : 'bg-fd-background text-fd-foreground',
      )}
    >
      <div className="font-medium">{label}</div>
      {note && <div className="mt-0.5 text-xs text-fd-muted-foreground">{note}</div>}
    </div>
  );
}

/**
 * A left-to-right flow diagram for docs pages: boxes joined by arrows, with no diagram library. Each step is a box,
 * or an array of boxes in one column. It renders on the server, works in light and dark mode, stacks top to bottom on
 * narrow screens, and reads as an ordered list to screen readers. Dashed boxes are things the library doesn't do.
 */
export function Flow({ title, steps, caption }: { title?: string; steps: FlowStep[]; caption?: string }) {
  return (
    <figure className="not-prose my-6 rounded-xl border bg-fd-card p-4">
      {title && <figcaption className="mb-3 font-medium text-fd-foreground">{title}</figcaption>}
      <ol className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
        {steps.map((step, i) => (
          <li key={i} className="flex flex-col items-stretch gap-2 md:flex-1 md:flex-row md:items-center">
            {i > 0 && (
              <span aria-hidden className="self-center text-fd-muted-foreground">
                <span className="md:hidden">↓</span>
                <span className="hidden md:inline">→</span>
              </span>
            )}
            <div className="flex flex-1 flex-col gap-2">
              {(Array.isArray(step) ? step : [step]).map((s, j) =>
                Array.isArray(s) ? null : <Box key={j} step={s} />,
              )}
            </div>
          </li>
        ))}
      </ol>
      {caption && <p className="mt-3 text-xs text-fd-muted-foreground">{caption}</p>}
    </figure>
  );
}
