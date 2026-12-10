'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { createSlotEngine, validateConfig, type SlotConfig } from '@neramjs/slots';
import { encodeCode } from '@/lib/playground/run';
import { basePath } from '@/lib/shared';
import { cn } from '@/lib/cn';

const DAYS = [
  ['2027-03-29', 'Mon 29'],
  ['2027-03-30', 'Tue 30'],
  ['2027-03-31', 'Wed 31'],
  ['2027-04-01', 'Thu 1'],
  ['2027-04-02', 'Fri 2'],
  ['2027-04-03', 'Sat 3'],
  ['2027-04-04', 'Sun 4'],
] as const;
const OPEN_ON = { 'mon-fri': 'Monday to Friday', 'mon-sat': 'Monday to Saturday', daily: 'Every day' } as const;
const ZONES = ['Europe/London', 'America/New_York', 'Asia/Kolkata', 'Australia/Sydney'] as const;
const NOW = '2027-03-28T00:00'; // a fixed Sunday, so the week below looks the same every day

const nextDay = (d: string) => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

const REASONS: Record<string, string> = {
  invalid: 'not a valid time',
  closed: 'closed that day',
  'outside-hours': 'outside opening hours',
  'off-grid': 'not the start of a slot',
  'too-soon': 'too soon to book',
  'too-far': 'too far ahead',
  'not-on-sale': 'not on sale yet',
  blocked: 'blocked',
  holiday: 'a holiday',
  break: 'during a break',
  booked: 'already booked',
};

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** A setting: its name on the left, its controls on the right (stacked on narrow screens). */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
      <span className="w-24 shrink-0 text-xs font-medium text-fd-muted-foreground">{label}</span>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** A row of mutually exclusive buttons. */
function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border bg-fd-background p-0.5">
      {options.map(([v, text]) => (
        <button
          key={String(v)}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={cn(
            'whitespace-nowrap rounded px-2.5 py-1 text-xs transition-colors',
            v === value ? 'bg-fd-primary text-fd-primary-foreground font-medium' : 'text-fd-muted-foreground hover:text-fd-foreground',
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Switch({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-2 text-left text-sm text-fd-foreground"
    >
      <span
        aria-hidden
        className={cn(
          'relative h-5 w-9 shrink-0 rounded-full border transition-colors',
          checked ? 'border-fd-primary bg-fd-primary' : 'bg-fd-muted',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-3.5 rounded-full bg-white shadow transition-[left]',
            checked ? 'left-[1.05rem]' : 'left-0.5',
          )}
        />
      </span>
      {children}
    </button>
  );
}

const input =
  'h-8 w-full min-w-0 rounded-md border bg-fd-background px-2 text-sm text-fd-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-primary/50';

/**
 * A small form over the real @neramjs/slots engine: change the hours, slot length, gap or step, and the slots update.
 * Runs in the browser with the package the site depends on, and links to the code playground with the same config.
 */
export function SlotsPlayground() {
  const [opens, setOpens] = useState('09:00');
  const [closes, setCloses] = useState('13:00');
  const [withBreak, setWithBreak] = useState(true);
  const [breakFrom, setBreakFrom] = useState('11:00');
  const [breakTo, setBreakTo] = useState('11:15');
  const [duration, setDuration] = useState(30);
  const [spacing, setSpacing] = useState<'gap' | 'step'>('gap');
  const [spacingValue, setSpacingValue] = useState(10);
  const [openOn, setOpenOn] = useState<keyof typeof OPEN_ON>('mon-fri');
  const [holiday, setHoliday] = useState(false);
  const [tz, setTz] = useState<(typeof ZONES)[number]>('Europe/London');
  const [date, setDate] = useState<string>(DAYS[1][0]);
  const [checkTime, setCheckTime] = useState('09:45');

  // Built from form fields, so it's checked at run time with validateConfig() rather than by the types.
  const config = useMemo(() => {
    const c: Record<string, unknown> = { tz, duration, hours: { [openOn]: [`${opens}-${closes}`] } };
    if (spacing === 'gap' && spacingValue > 0) c.gap = spacingValue;
    if (spacing === 'step') c.step = spacingValue;
    if (withBreak) c.breaks = { daily: [`${breakFrom}-${breakTo}`] };
    if (holiday) c.holidays = ['2027-04-02'];
    return c as unknown as SlotConfig;
  }, [tz, duration, openOn, opens, closes, spacing, spacingValue, withBreak, breakFrom, breakTo, holiday]);

  const result = useMemo(() => {
    const { issues } = validateConfig(config);
    if (issues.length) return { issues: issues.map((i) => `${i.path}: ${i.message}`) };
    const engine = createSlotEngine(config);
    const day = (d: string) => engine.slots(d, nextDay(d), { now: NOW, as: (x) => x.format('HH:mm') });
    const counts = Object.fromEntries(DAYS.map(([d]) => [d, day(d).length]));
    const slots = day(date);
    const check = engine.check(`${date}T${checkTime}`, { now: NOW });
    return { slots, counts, check };
  }, [config, date, checkTime]);

  // The timeline spans the opening window; overnight hours (closes before opens) show the list only.
  const from = minutes(opens);
  const to = minutes(closes);
  const span = to - from;
  const pct = (t: string) => `${((minutes(t) - from) / span) * 100}%`;
  const ticks: string[] = [];
  if (span > 0) {
    const stepMin = span > 360 ? 120 : 60;
    for (let m = Math.ceil(from / stepMin) * stepMin; m <= to; m += stepMin)
      ticks.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
  }
  const showBreak = withBreak && span > 0 && minutes(breakFrom) < minutes(breakTo) && minutes(breakTo) > from && minutes(breakFrom) < to;

  const code = `import { createSlotEngine } from '@neramjs/slots'

const engine = createSlotEngine(${JSON.stringify(config, null, 2)})
const now = '${NOW}'

console.log(engine.slots('${date}', '${nextDay(date)}', { now, as: (d) => d.format('HH:mm') }).map((s) => s.start + '-' + s.end))
console.log(engine.check('${date}T${checkTime}', { now }).reason)
`;

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border bg-fd-card">
      <div className="flex flex-col">
        {/* Settings: one labelled row each */}
        <div className="flex flex-col gap-2.5 border-b bg-fd-background/40 p-4">
          <Row label="Hours">
            <input type="time" step={900} className={cn(input, 'w-32')} value={opens} onChange={(e) => setOpens(e.target.value)} aria-label="Opens" />
            <span className="text-xs text-fd-muted-foreground">to</span>
            <input type="time" step={900} className={cn(input, 'w-32')} value={closes} onChange={(e) => setCloses(e.target.value)} aria-label="Closes" />
          </Row>
          <Row label="Open on">
            <Segmented
              label="Open on"
              value={openOn}
              options={[['mon-fri', 'Mon–Fri'], ['mon-sat', 'Mon–Sat'], ['daily', 'Every day']] as const}
              onChange={setOpenOn}
            />
          </Row>
          <Row label="Slot length">
            <Segmented
              label="Slot length in minutes"
              value={duration}
              options={[15, 30, 45, 60, 90].map((m) => [m, `${m} min`] as const)}
              onChange={setDuration}
            />
          </Row>
          <Row label="Spacing">
            <Segmented
              label="Spacing"
              value={spacing}
              options={[['gap', 'Gap after'], ['step', 'Start every']] as const}
              onChange={setSpacing}
            />
            <div className="relative w-20 shrink-0">
              <input
                type="number" min={spacing === 'step' ? 5 : 0} max={240} step={5}
                className={cn(input, 'pe-9')} value={spacingValue}
                onChange={(e) => setSpacingValue(Number(e.target.value))}
                aria-label={`${spacing} in minutes`}
              />
              <span className="pointer-events-none absolute inset-y-0 end-2 flex items-center text-xs text-fd-muted-foreground">min</span>
            </div>
          </Row>
          <Row label="Break">
            <Switch checked={withBreak} onChange={setWithBreak}>
              <span className="sr-only">Daily break</span>
            </Switch>
            {withBreak ? (
              <span className="flex items-center gap-2">
                <input type="time" step={900} className={cn(input, 'w-[7.25rem] sm:w-32')} value={breakFrom} onChange={(e) => setBreakFrom(e.target.value)} aria-label="Break starts" />
                <span className="text-xs text-fd-muted-foreground">to</span>
                <input type="time" step={900} className={cn(input, 'w-[7.25rem] sm:w-32')} value={breakTo} onChange={(e) => setBreakTo(e.target.value)} aria-label="Break ends" />
              </span>
            ) : (
              <span className="text-xs text-fd-muted-foreground">none</span>
            )}
          </Row>
          <Row label="Holiday">
            <Switch checked={holiday} onChange={setHoliday}>
              <span className="text-xs text-fd-muted-foreground">closed on Fri 2 April</span>
            </Switch>
          </Row>
          <Row label="Time zone">
            <select className={cn(input, 'w-auto')} value={tz} onChange={(e) => setTz(e.target.value as (typeof ZONES)[number])} aria-label="Time zone">
              {ZONES.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </Row>
        </div>

        {/* Result */}
        <div className="flex min-w-0 flex-col gap-4 p-4">
          <div role="tablist" aria-label="Day" className="grid grid-cols-7 gap-1">
            {DAYS.map(([d, label]) => {
              const n = 'counts' in result ? result.counts?.[d] : undefined;
              const [wd, num] = label.split(' ');
              return (
                <button
                  key={d} type="button" role="tab" aria-selected={d === date} onClick={() => setDate(d)}
                  className={cn(
                    'flex flex-col items-center rounded-lg border px-1 py-1.5 transition-colors',
                    d === date ? 'border-fd-primary bg-fd-primary/10' : 'hover:bg-fd-accent',
                  )}
                >
                  <span className="text-[11px] text-fd-muted-foreground">{wd}</span>
                  <span className="text-sm font-semibold text-fd-foreground">{num}</span>
                  <span className={cn('mt-0.5 text-[10px] tabular-nums', n ? 'text-fd-primary' : 'text-fd-muted-foreground')}>
                    {n === undefined ? '–' : n === 0 ? 'closed' : (
                      <>
                        {n}
                        <span className="max-sm:sr-only"> slots</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {'issues' in result ? (
            <ul className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-fd-foreground">
              {result.issues?.map((m) => <li key={m}>{m}</li>)}
            </ul>
          ) : (
            <>
              <div aria-live="polite">
                <p className="mb-2 text-sm text-fd-muted-foreground">
                  {result.slots.length === 0
                    ? 'No slots on this day.'
                    : <><span className="font-medium text-fd-foreground">{result.slots.length} slots</span>, in {tz} time. Pick one to check it.</>}
                </p>

                {span > 0 && result.slots.length > 0 && (
                  <div className="mb-3" aria-hidden>
                    <div className="relative h-9 rounded-md border bg-fd-background">
                      {showBreak && (
                        <div
                          className="absolute inset-y-0 flex items-center justify-center text-[10px] text-fd-muted-foreground"
                          style={{
                            left: pct(breakFrom < opens ? opens : breakFrom),
                            width: `calc(${pct(breakTo > closes ? closes : breakTo)} - ${pct(breakFrom < opens ? opens : breakFrom)})`,
                            backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 4px, color-mix(in oklab, currentColor 22%, transparent) 4px 5px)',
                          }}
                        />
                      )}
                      {result.slots.map((sl) => (
                        <button
                          key={sl.start} type="button" tabIndex={-1} onClick={() => setCheckTime(sl.start)}
                          className={cn(
                            'absolute inset-y-1 rounded-sm border transition-colors',
                            sl.start === checkTime ? 'border-fd-primary bg-fd-primary' : 'border-fd-primary/40 bg-fd-primary/20 hover:bg-fd-primary/35',
                          )}
                          style={{ left: pct(sl.start), width: `calc(${pct(sl.end)} - ${pct(sl.start)} - 2px)` }}
                        />
                      ))}
                    </div>
                    <div className="relative mt-1 h-4 text-[10px] text-fd-muted-foreground">
                      {ticks.map((t) => (
                        <span key={t} className="absolute -translate-x-1/2" style={{ left: pct(t) }}>{t}</span>
                      ))}
                    </div>
                  </div>
                )}

                <ul className="flex flex-wrap gap-1.5">
                  {result.slots.map((sl) => (
                    <li key={sl.start}>
                      <button
                        type="button" onClick={() => setCheckTime(sl.start)} aria-pressed={sl.start === checkTime}
                        className={cn(
                          'rounded-md border px-2 py-1 font-mono text-xs transition-colors',
                          sl.start === checkTime
                            ? 'border-fd-primary bg-fd-primary text-fd-primary-foreground'
                            : 'border-fd-primary/30 bg-fd-primary/10 text-fd-foreground hover:bg-fd-primary/20',
                        )}
                      >
                        {sl.start}–{sl.end}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-2 rounded-lg border bg-fd-background/60 p-2.5 text-sm">
                <span className="text-fd-muted-foreground">Can a visitor book</span>
                <input type="time" className={cn(input, 'w-32')} value={checkTime} onChange={(e) => setCheckTime(e.target.value)} aria-label="Time to check" />
                <span className="text-fd-muted-foreground">?</span>
                <span aria-live="polite" className="ms-auto">
                  {result.check.ok ? (
                    <span className="rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-medium text-green-700 dark:text-green-400">Yes, it’s free</span>
                  ) : (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      No: {REASONS[result.check.reason] ?? result.check.reason}{' '}
                      <code className="font-mono opacity-70">({result.check.reason})</code>
                    </span>
                  )}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      <details className="border-t text-sm">
        <summary className="cursor-pointer px-4 py-2 text-fd-muted-foreground hover:text-fd-foreground">The config</summary>
        <pre className="overflow-x-auto bg-fd-background px-4 py-3 text-xs">{JSON.stringify(config, null, 2)}</pre>
      </details>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-xs text-fd-muted-foreground">
        <span>Runs @neramjs/slots in your browser.</span>
        <a className="font-medium text-fd-primary hover:underline" href={`${basePath}/playground#code=${encodeCode(code)}`}>
          Open as code in the playground →
        </a>
      </div>
    </div>
  );
}
