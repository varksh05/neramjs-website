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

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs text-fd-muted-foreground">
      {label}
      {children}
    </label>
  );
}

const input =
  'rounded-md border bg-fd-background px-2 py-1.5 text-sm text-fd-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-fd-primary/50';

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
    const slots = engine.slots(date, nextDay(date), { now: NOW, as: (d) => d.format('HH:mm') });
    const check = engine.check(`${date}T${checkTime}`, { now: NOW });
    return { slots, check, version: engine.version };
  }, [config, date, checkTime]);

  const code = `import { createSlotEngine } from '@neramjs/slots'

const engine = createSlotEngine(${JSON.stringify(config, null, 2)})
const now = '${NOW}'

console.log(engine.slots('${date}', '${nextDay(date)}', { now, as: (d) => d.format('HH:mm') }).map((s) => s.start + '-' + s.end))
console.log(engine.check('${date}T${checkTime}', { now }).reason)
`;

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border bg-fd-card">
      <div className="grid gap-3 border-b p-4 sm:grid-cols-3">
        <Field label="Opens">
          <input type="time" step={900} className={input} value={opens} onChange={(e) => setOpens(e.target.value)} />
        </Field>
        <Field label="Closes">
          <input type="time" step={900} className={input} value={closes} onChange={(e) => setCloses(e.target.value)} />
        </Field>
        <Field label="Open on">
          <select className={input} value={openOn} onChange={(e) => setOpenOn(e.target.value as keyof typeof OPEN_ON)}>
            {Object.entries(OPEN_ON).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </Field>
        <Field label="duration (minutes)">
          <select className={input} value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {[15, 20, 30, 45, 60, 90].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </Field>
        <Field label="Between slots">
          <div className="flex gap-2">
            <select className={cn(input, 'flex-1')} value={spacing} onChange={(e) => setSpacing(e.target.value as 'gap' | 'step')}>
              <option value="gap">gap</option>
              <option value="step">step</option>
            </select>
            <input
              type="number" min={spacing === 'step' ? 5 : 0} max={240} step={5}
              className={cn(input, 'w-20')} value={spacingValue}
              onChange={(e) => setSpacingValue(Number(e.target.value))}
              aria-label={`${spacing} in minutes`}
            />
          </div>
        </Field>
        <Field label="Time zone">
          <select className={input} value={tz} onChange={(e) => setTz(e.target.value as (typeof ZONES)[number])}>
            {ZONES.map((z) => (
              <option key={z}>{z}</option>
            ))}
          </select>
        </Field>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-2 text-sm sm:col-span-3">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={withBreak} onChange={(e) => setWithBreak(e.target.checked)} />
            Break
          </label>
          {withBreak && (
            <span className="flex items-center gap-1.5">
              <input type="time" step={900} className={input} value={breakFrom} onChange={(e) => setBreakFrom(e.target.value)} aria-label="Break starts" />
              to
              <input type="time" step={900} className={input} value={breakTo} onChange={(e) => setBreakTo(e.target.value)} aria-label="Break ends" />
            </span>
          )}
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={holiday} onChange={(e) => setHoliday(e.target.checked)} />
            Closed on Fri 2 April
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div role="tablist" aria-label="Day" className="flex flex-wrap gap-1.5">
          {DAYS.map(([d, label]) => (
            <button
              key={d} type="button" role="tab" aria-selected={d === date} onClick={() => setDate(d)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs',
                d === date ? 'border-fd-primary bg-fd-primary/15 font-medium text-fd-foreground' : 'text-fd-muted-foreground hover:bg-fd-accent',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {'issues' in result ? (
          <ul className="rounded-md border border-red-500/40 bg-red-500/10 p-3 text-sm text-fd-foreground">
            {result.issues?.map((m) => <li key={m}>{m}</li>)}
          </ul>
        ) : (
          <>
            <div aria-live="polite">
              <p className="mb-2 text-sm text-fd-muted-foreground">
                {result.slots.length === 0 ? 'No slots on this day.' : `${result.slots.length} slots, in ${tz} time:`}
              </p>
              <ul className="flex flex-wrap gap-1.5">
                {result.slots.map((s) => (
                  <li key={s.start} className="rounded-md border border-fd-primary/40 bg-fd-primary/10 px-2 py-1 font-mono text-xs">
                    {s.start}–{s.end}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-fd-muted-foreground">Check</span>
              <input type="time" className={input} value={checkTime} onChange={(e) => setCheckTime(e.target.value)} aria-label="Time to check" />
              <span aria-live="polite">
                {result.check.ok ? (
                  <span className="font-medium text-green-700 dark:text-green-400">can be booked</span>
                ) : (
                  <>
                    can't be booked: <code className="rounded bg-fd-muted px-1 py-0.5 text-xs">{result.check.reason}</code>
                  </>
                )}
              </span>
            </div>
          </>
        )}
      </div>

      <details className="border-t text-sm">
        <summary className="cursor-pointer px-4 py-2 text-fd-muted-foreground hover:text-fd-foreground">The config</summary>
        <pre className="overflow-x-auto bg-fd-background px-4 py-3 text-xs">{JSON.stringify(config, null, 2)}</pre>
      </details>
      <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-fd-muted-foreground">
        <span>Runs @neramjs/slots in your browser.</span>
        <a className="font-medium text-fd-primary hover:underline" href={`${basePath}/playground#code=${encodeCode(code)}`}>
          Open as code in the playground →
        </a>
      </div>
    </div>
  );
}
