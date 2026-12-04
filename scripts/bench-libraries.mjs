/**
 * Times the same date operations (milliseconds for 10,000 of each, lower is better) in neramjs, Luxon, Day.js and date-fns, for the table on /docs/performance.
 *
 *   npm run bench:libraries            full run (about 3 minutes), as published
 *   QUICK=1 npm run bench:libraries    about 20 seconds, for a rough check
 *
 * Fairness rules:
 * - Every library gets the same 1,000 different instants (in America/New_York), so none gains from a repeated input.
 * - Every result is turned into a number (or kept as a string) before the timer stops, so a library that computes
 *   lazily still pays for the work.
 * - Before timing, the libraries must agree on the answer for every operation; the script stops if they don't.
 * - Each figure is the median of 7 timed runs after a warm-up.
 * - neramjs caches each zone's UTC offset per day, so the time-zone rows that reuse the same 1,000 dates mostly hit
 *   that cache. The "a new day every call" rows show the other end: every call is on a day not seen before.
 *
 *   ONLY='time zone' npm run bench:libraries    only the rows whose name contains the text
 *
 * neramjs is the version in package.json; Luxon, Day.js and date-fns are pinned in devDependencies.
 */
import { createRequire } from 'node:module'
import { neram } from 'neramjs'
import { DateTime } from 'luxon'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'
import { addDays, differenceInDays, format, parseISO, startOfDay, startOfMonth } from 'date-fns'
import { TZDate } from '@date-fns/tz'

dayjs.extend(utc)
dayjs.extend(timezone)

const ZONE = 'America/New_York'
const N = 1000
const QUICK = !!process.env.QUICK
const ROUNDS = QUICK ? 20 : 200
const REPEATS = 7

// 1,000 different instants spread over 2026–2028
const isos = Array.from({ length: N }, (_, i) => new Date(Date.UTC(2026, 0, 1) + i * 0.97 * 86400e3).toISOString())
const walls = isos.map((s) => s.slice(0, 19)) // read as wall times in ZONE
const nm = isos.map((s) => neram(s))
const lx = isos.map((s) => DateTime.fromISO(s))
const dj = isos.map((s) => dayjs(s))
const df = isos.map((s) => parseISO(s))
const nmz = nm.map((d) => d.tz(ZONE))
const lxz = lx.map((d) => d.setZone(ZONE))
const djz = dj.map((d) => d.tz(ZONE))
const dfz = df.map((d) => new TZDate(d, ZONE))
const other = (i) => (i * 7) % N

// For the "new day every call" rows: each call lands on a UTC day no earlier call used, so a library that
// caches time-zone offsets per day (neramjs does) gets no cache hits.
const DAY = 86400e3
let fresh = Date.UTC(1900, 0, 1)
const freshMs = () => (fresh += DAY + 37 * 60e3)
const freshWall = () => new Date(freshMs()).toISOString().slice(0, 19)

const wallParts = (w) => [+w.slice(0, 4), +w.slice(5, 7) - 1, +w.slice(8, 10), +w.slice(11, 13), +w.slice(14, 16), +w.slice(17, 19)]

/** Each operation, per library. Return a number or a string. */
const ops = {
  'parse an ISO string': {
    neramjs: (i) => +neram(isos[i]),
    Luxon: (i) => +DateTime.fromISO(isos[i]),
    'Day.js': (i) => +dayjs(isos[i]),
    'date-fns': (i) => +parseISO(isos[i]),
  },
  "format('YYYY-MM-DD HH:mm:ss')": {
    neramjs: (i) => nm[i].format('YYYY-MM-DD HH:mm:ss'),
    Luxon: (i) => lx[i].toFormat('yyyy-MM-dd HH:mm:ss'),
    'Day.js': (i) => dj[i].format('YYYY-MM-DD HH:mm:ss'),
    'date-fns': (i) => format(df[i], 'yyyy-MM-dd HH:mm:ss'),
  },
  "add(1, 'day')": {
    neramjs: (i) => +nm[i].add(1, 'day'),
    Luxon: (i) => +lx[i].plus({ days: 1 }),
    'Day.js': (i) => +dj[i].add(1, 'day'),
    'date-fns': (i) => +addDays(df[i], 1),
  },
  "startOf('month')": {
    neramjs: (i) => +nm[i].startOf('month'),
    Luxon: (i) => +lx[i].startOf('month'),
    'Day.js': (i) => +dj[i].startOf('month'),
    'date-fns': (i) => +startOfMonth(df[i]),
  },
  "diff(x, 'day'), parsing x": {
    neramjs: (i) => nm[i].diff(isos[other(i)], 'day'),
    Luxon: (i) => Math.trunc(lx[i].diff(DateTime.fromISO(isos[other(i)]), 'days').days),
    'Day.js': (i) => dj[i].diff(isos[other(i)], 'day'),
    'date-fns': (i) => differenceInDays(df[i], parseISO(isos[other(i)])),
  },
  'convert to a time zone': {
    neramjs: (i) => nm[i].tz(ZONE).hour(),
    Luxon: (i) => lx[i].setZone(ZONE).hour,
    'Day.js': (i) => dj[i].tz(ZONE).hour(),
    'date-fns': (i) => new TZDate(df[i], ZONE).getHours(),
  },
  'convert to a time zone, a new day every call': {
    neramjs: () => neram(freshMs()).tz(ZONE).hour(),
    Luxon: () => DateTime.fromMillis(freshMs()).setZone(ZONE).hour,
    'Day.js': () => dayjs(freshMs()).tz(ZONE).hour(),
    'date-fns': () => new TZDate(freshMs(), ZONE).getHours(),
  },
  'parse a wall time in a time zone': {
    neramjs: (i) => +neram.tz(walls[i], ZONE),
    Luxon: (i) => +DateTime.fromISO(walls[i], { zone: ZONE }),
    'Day.js': (i) => +dayjs.tz(walls[i], ZONE),
    'date-fns': (i) => +TZDate.tz(ZONE, ...wallParts(walls[i])),
  },
  'parse a wall time in a time zone, a new day every call': {
    neramjs: () => +neram.tz(freshWall(), ZONE),
    Luxon: () => +DateTime.fromISO(freshWall(), { zone: ZONE }),
    'Day.js': () => +dayjs.tz(freshWall(), ZONE),
    'date-fns': () => +TZDate.tz(ZONE, ...wallParts(freshWall())),
  },
  "in a time zone: add(1, 'day') and format": {
    neramjs: (i) => nmz[i].add(1, 'day').format('YYYY-MM-DD HH:mm'),
    Luxon: (i) => lxz[i].plus({ days: 1 }).toFormat('yyyy-MM-dd HH:mm'),
    'Day.js': (i) => djz[i].add(1, 'day').format('YYYY-MM-DD HH:mm'),
    'date-fns': (i) => format(addDays(dfz[i], 1), 'yyyy-MM-dd HH:mm'),
  },
  "in a time zone: startOf('day')": {
    neramjs: (i) => +nmz[i].startOf('day'),
    Luxon: (i) => +lxz[i].startOf('day'),
    'Day.js': (i) => +djz[i].startOf('day'),
    'date-fns': (i) => +startOfDay(dfz[i]),
  },
}

// 1. The libraries must agree before their speed means anything.
let disagreements = 0
for (const [op, libs] of Object.entries(ops)) {
  if (op.includes('new day')) continue
  for (let i = 0; i < N; i += 37) {
    const answers = Object.entries(libs).map(([lib, f]) => [lib, f(i)])
    if (new Set(answers.map(([, v]) => String(v))).size > 1) {
      if (disagreements++ < 5) console.error(`✖ ${op} on ${isos[i]}: ${answers.map(([l, v]) => `${l}=${v}`).join(', ')}`)
    }
  }
}
if (disagreements) {
  console.error(`\n${disagreements} disagreements: fix the operations before timing them.`)
  process.exit(1)
}

// 2. Time them.
const versions = Object.fromEntries(
  ['neramjs', 'luxon', 'dayjs', 'date-fns', '@date-fns/tz'].map((p) => [p, createRequire(import.meta.url)(`${p}/package.json`).version]),
)
console.error(`neramjs ${versions.neramjs}, Luxon ${versions.luxon}, Day.js ${versions.dayjs}, date-fns ${versions['date-fns']} + @date-fns/tz ${versions['@date-fns/tz']}`)
console.error(`Node ${process.version}, ${QUICK ? 'quick run' : 'full run'}: ${(ROUNDS * N).toLocaleString('en')} calls × ${REPEATS} per figure\n`)

const fmt = (v) => (v < 1 ? v.toFixed(2) : v < 10 ? v.toFixed(1) : String(Math.round(v)))
const libs = Object.keys(Object.values(ops)[0])
const rows = []
for (const [op, fns] of Object.entries(ops)) {
  if (process.env.ONLY && !op.includes(process.env.ONLY)) continue
  const row = { op }
  const rounds = op.includes('new day') ? Math.max(2, ROUNDS / 20) : ROUNDS
  for (const lib of libs) {
    const f = fns[lib]
    let sink
    for (let r = 0; r < Math.max(2, rounds / 4); r++) for (let i = 0; i < N; i++) sink = f(i)
    const times = []
    for (let k = 0; k < REPEATS; k++) {
      const start = performance.now()
      for (let r = 0; r < rounds; r++) for (let i = 0; i < N; i++) sink = f(i)
      times.push(performance.now() - start)
    }
    globalThis.__sink = sink
    times.sort((a, b) => a - b)
    row[lib] = (times[REPEATS >> 1] / (rounds * N)) * 10_000 // ms for 10,000 operations
  }
  rows.push(row)
  console.error(`  ${op.padEnd(42)} ${libs.map((l) => `${l} ${fmt(row[l])} ms`).join('  ')}`)
}

// 3. A Markdown table: milliseconds for 10,000 operations, lower is better, fastest in bold.
console.log(`\n| Operation | ${libs.join(' | ')} |\n|---|${libs.map(() => '---').join('|')}|`)
for (const row of rows) {
  const best = Math.min(...libs.map((l) => +fmt(row[l])))
  console.log(`| ${row.op} | ${libs.map((l) => (+fmt(row[l]) === best ? `**${fmt(row[l])}**` : fmt(row[l]))).join(' | ')} |`)
}
