/**
 * The booking-app benchmark on /docs/benchmarks and the home page: the date code a real booking app runs on each
 * request, written once per library in scripts/bench-app/, timed and checked against the right answers.
 *
 *   npm run bench:app            full run (a few minutes), as published
 *   QUICK=1 npm run bench:app    about 30 seconds, for a rough check
 *
 * The app is a clinic in America/New_York, so daylight saving is part of the test. Each request is one of:
 * - Show a week: 35 appointments from the database (UTC ISO strings) shown in the clinic's zone
 * - Book a time: a wall time a visitor picked, stored as UTC, with its weekday
 * - A day's slots: the 16 half-hour slots from 09:00 to 17:00 on one date
 * - A weekly series: a 09:00 session every week for a year, as UTC
 *
 * How it's fair, and close to a real server:
 * - Every request is on a different date: 400 dates over 2027 and 2028, both daylight-saving changes included.
 *   Nothing is timed on one repeated input, so a per-day cache only helps as much as it would in a real app.
 * - Before timing, every library's answers are checked against a reference built only on Intl. A library that
 *   gets some answers wrong is still timed, and its wrong answers are reported.
 * - Each library runs in its own Node process, so one library's warm-up doesn't help or hurt another. Each figure is
 *   the median of 7 timed runs after a warm-up, averaged over 3 processes.
 *
 * Prints Markdown for the docs and JSON for lib/benchmarks.ts.
 */
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const LIBS = {
  neramjs: './bench-app/neramjs.mjs',
  'neramjs + packages': './bench-app/neramjs-packages.mjs',
  Luxon: './bench-app/luxon.mjs',
  'Day.js': './bench-app/dayjs.mjs',
  'date-fns': './bench-app/date-fns.mjs',
}
const QUICK = !!process.env.QUICK
const PROCESSES = QUICK ? 1 : 3
const REPEATS = 7
const ZONE = 'America/New_York'

// 400 dates over 2027–2028, one per request. Both years' daylight-saving changes fall inside.
const DATES = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2027, 0, 1) + i * 1.83 * 86400e3).toISOString().slice(0, 10))

/** The input for request `i` of each scenario. */
const inputs = {
  showWeek: DATES.map((date, i) =>
    Array.from({ length: 35 }, (_, k) => {
      const t = Date.parse(`${date}T00:00Z`) + Math.floor(k / 5) * 86400e3 + (13 * 60 + ((k * 97 + i * 31) % 540)) * 60e3
      return new Date(t).toISOString()
    }),
  ),
  book: DATES.map((date, i) => `${date}T${String(9 + (i % 8)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`),
  daySlots: DATES,
  weeklySeries: DATES.map((date) => `${date}T09:00`),
}
const SCENARIOS = Object.keys(inputs)

// ---------- the reference: wall times in a zone, from Intl only ----------
const dtf = new Intl.DateTimeFormat('en-US', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short' })
const wallOf = (ms) => Object.fromEntries(dtf.formatToParts(ms).map((p) => [p.type, p.value]))
const offsetAt = (ms) => {
  const w = wallOf(ms)
  return Date.UTC(+w.year, +w.month - 1, +w.day, +w.hour, +w.minute, +w.second) - Math.floor(ms / 1000) * 1000
}
/** A wall time in ZONE as epoch ms. (The benchmark never asks for a time the clocks skip or repeat.) */
const fromWall = (y, mo, d, h, mi) => {
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const first = guess - offsetAt(guess)
  return guess - offsetAt(first)
}
const parseWall = (w) => fromWall(+w.slice(0, 4), +w.slice(5, 7), +w.slice(8, 10), +w.slice(11, 13), +w.slice(14, 16))
const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
const reference = {
  showWeek: (isos) => isos.map((iso) => { const w = wallOf(Date.parse(iso)); return `${w.year}-${w.month}-${w.day} ${w.hour}:${w.minute}` }),
  book: (wall) => { const ms = parseWall(wall); return [new Date(ms).toISOString(), DAYS[wallOf(ms).weekday]] },
  daySlots: (date) => Array.from({ length: 16 }, (_, i) => parseWall(`${date}T09:00`) + i * 30 * 60e3),
  weeklySeries: (wall) =>
    Array.from({ length: 52 }, (_, i) => {
      const d = new Date(Date.UTC(+wall.slice(0, 4), +wall.slice(5, 7) - 1, +wall.slice(8, 10) + 7 * i))
      return new Date(fromWall(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 9, 0)).toISOString()
    }),
}

// ---------- a child process: check, then time one library ----------
if (process.argv[2] === '--child') {
  const lib = process.argv[3]
  const mod = await import(new URL(LIBS[lib], import.meta.url))
  const out = { wrong: {}, ms: {} }
  for (const s of SCENARIOS) {
    // Count wrong answers one by one: a series of 52 sessions with 30 at the wrong time is 30 wrong.
    let wrong = 0
    let of = 0
    let example
    for (const input of inputs[s]) {
      const got = mod[s](input)
      const want = reference[s](input)
      const g = s === 'book' ? [got] : got
      const w = s === 'book' ? [want] : want
      of += w.length
      w.forEach((x, k) => {
        if (JSON.stringify(g[k]) === JSON.stringify(x)) return
        wrong++
        example ??= { input, got: g[k], want: x }
      })
    }
    out.wrong[s] = { wrong, of, example }

    const f = mod[s]
    const xs = inputs[s]
    const rounds = QUICK ? 3 : s === 'book' ? 60 : 15
    let sink
    for (let r = 0; r < rounds; r++) for (const x of xs) sink = f(x) // warm up
    const times = []
    for (let k = 0; k < REPEATS; k++) {
      const start = performance.now()
      for (let r = 0; r < rounds; r++) for (const x of xs) sink = f(x)
      times.push(performance.now() - start)
    }
    globalThis.__sink = sink
    times.sort((a, b) => a - b)
    out.ms[s] = (times[REPEATS >> 1] / (rounds * xs.length)) * 1000 // ms per 1,000 requests
  }
  process.stdout.write(JSON.stringify(out))
  process.exit(0)
}

// ---------- the parent: run every library, then report ----------
const self = fileURLToPath(import.meta.url)
const require = createRequire(import.meta.url)
const v = (p) => require(`${p}/package.json`).version
console.error(
  `neramjs ${v('neramjs')} (@neramjs/recur ${v('@neramjs/recur')}, @neramjs/slots ${v('@neramjs/slots')}), Luxon ${v('luxon')}, ` +
    `Day.js ${v('dayjs')}, date-fns ${v('date-fns')} + @date-fns/tz ${v('@date-fns/tz')}; Node ${process.version}; ` +
    `${PROCESSES} process${PROCESSES > 1 ? 'es' : ''} per library${QUICK ? ' (quick run)' : ''}\n`,
)

const results = {}
for (const lib of Object.keys(LIBS)) {
  const runs = []
  for (let p = 0; p < PROCESSES; p++) runs.push(JSON.parse(execFileSync(process.execPath, [self, '--child', lib], { encoding: 'utf8', maxBuffer: 1 << 24 })))
  const ms = Object.fromEntries(SCENARIOS.map((s) => [s, runs.reduce((a, r) => a + r.ms[s], 0) / runs.length]))
  results[lib] = { ms, wrong: runs[0].wrong }
  console.error(`  ${lib.padEnd(19)} ${SCENARIOS.map((s) => `${s} ${ms[s].toFixed(2)} ms`).join('  ')}`)
}

console.error('\nWrong answers:')
let anyWrong = false
for (const [lib, { wrong }] of Object.entries(results)) {
  for (const [s, w] of Object.entries(wrong)) {
    if (!w.wrong) continue
    anyWrong = true
    console.error(`  ${lib}, ${s}: ${w.wrong} of ${w.of} answers. For ${JSON.stringify(w.example.input).slice(0, 80)}: got ${JSON.stringify(w.example.got)}, want ${JSON.stringify(w.example.want)}`)
  }
}
if (!anyWrong) console.error('  none')

const fmt = (x) => (x < 1 ? x.toFixed(2) : x < 10 ? x.toFixed(1) : String(Math.round(x)))
console.log(`\n| Request (ms per 1,000) | ${Object.keys(LIBS).join(' | ')} |\n|---|${Object.keys(LIBS).map(() => '---').join('|')}|`)
for (const s of SCENARIOS) console.log(`| ${s} | ${Object.values(results).map((r) => fmt(r.ms[s]) + (r.wrong[s].wrong ? ` (${Math.round((100 * r.wrong[s].wrong) / r.wrong[s].of)}% wrong)` : '')).join(' | ')} |`)
console.log('\n' + JSON.stringify(results, (k, val) => (k === 'example' ? undefined : typeof val === 'number' ? +val.toPrecision(3) : val), 2))
