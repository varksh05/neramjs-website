/**
 * The speed figures on /docs/slots/performance and /docs/slots/why: how long @neramjs/slots takes to answer "can this
 * time be booked?", against the usual hand-written way of answering it (list the day's free slots, then search the
 * list). Both use the installed package, so the comparison is of the two approaches, not of two libraries.
 *
 *   npm run bench:slots
 *
 * Workload (the same as `npm run bench` in packages/slots):
 * - A clinic in America/New_York, so daylight saving is part of the test: two windows on weekdays (30-minute slots
 *   with a 10-minute gap, then 15-minute slots with a 5-minute gap), Saturday mornings, a daily break, and different
 *   summer hours.
 * - 1,500 bookings, one every 5 hours through 2026, passed through prepare() once.
 * - 100,000 times spread over 2026 to check. Most fall outside opening hours, as most times of a week do, so the
 *   figures are also given for the times inside opening hours only, where listing the day costs the most.
 *
 * How it's fair:
 * - Before timing, both approaches are run on every time and must give the same answer.
 * - The list-and-search approach gets each time's local date worked out in advance, outside the timing. A real app
 *   would have to do that too, so this flatters it.
 * - Each figure is the median of 7 timed runs after one warm-up run, in one Node process.
 */
import { createRequire } from 'node:module'
import { cpus, totalmem, platform, release } from 'node:os'
import { createSlotEngine } from '@neramjs/slots'

const require = createRequire(import.meta.url)
const version = (name) => require(`${name}/package.json`).version
const ZONE = 'America/New_York'

const config = {
  tz: ZONE, duration: 30, gap: 10,
  hours: { 'mon-fri': [{ time: '09:00-13:00', label: 'Morning' }, { time: '17:00-21:00', duration: 15, gap: 5 }], sat: ['10:00-12:00'] },
  breaks: { daily: ['11:00-11:15'] },
  periods: [{ from: '2026-07-01', until: '2026-08-31', hours: { daily: ['08:00-12:00'] } }],
}
const now = Date.parse('2026-01-01T00:00:00Z')
const from = now
const times = Array.from({ length: 100_000 }, (_, i) => from + ((i * 2_654_435_761) % 525_600) * 60_000)
// Snap a third of the times to a 5-minute mark, so a fair share of them land on a slot start.
for (let i = 0; i < times.length; i += 3) times[i] -= times[i] % 300_000

const engine = createSlotEngine(config)
const bookings = engine.prepare(
  Array.from({ length: 1500 }, (_, i) => { const s = from + i * 5 * 3_600_000; return { start: s, end: s + 30 * 60_000 } }),
)

const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const dates = times.map((t) => localDate.format(t))
const nextDay = (d) => new Date(Date.parse(`${d}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
const days = new Map(dates.map((d) => [d, nextDay(d)]))

const viaCheck = (i) => engine.check(times[i], { now, bookings }).ok
const viaList = (i) => {
  const d = dates[i]
  return engine.slots(d, days.get(d), { now, bookings, as: 'epoch' }).some((s) => s.start === times[i])
}

// Same answers first.
let bookable = 0
const open = []
for (let i = 0; i < times.length; i++) {
  const a = viaCheck(i)
  if (a !== viaList(i)) throw new Error(`The two approaches disagree at ${new Date(times[i]).toISOString()}`)
  if (a) bookable++
  if (!['closed', 'outside-hours'].includes(engine.check(times[i], { now, bookings }).reason)) open.push(i)
}
const all = times.map((_, i) => i)

function time(fn, which = all) {
  const loop = () => { for (const i of which) fn(i) }
  loop() // warm up
  const runs = []
  for (let r = 0; r < 7; r++) {
    const t = performance.now()
    loop()
    runs.push(((performance.now() - t) * 1000) / which.length)
  }
  return runs.sort((a, b) => a - b)[3]
}

const check = time(viaCheck)
const list = time(viaList)
const checkOpen = time(viaCheck, open)
const listOpen = time(viaList, open)

const cpu = cpus()[0]?.model ?? 'unknown CPU'
console.log(`${cpu}, ${Math.round(totalmem() / 2 ** 30)} GB, Node.js ${process.versions.node}, ${platform()} ${release()}`)
console.log(`@neramjs/slots ${version('@neramjs/slots')}, neramjs ${version('neramjs')}`)
const n = (x) => x.toLocaleString('en')
console.log(`${n(times.length)} times: ${n(open.length)} inside opening hours, ${n(bookable)} bookable. Both approaches agree on every one.\n`)
console.log('| Approach | Every time | Inside opening hours |')
console.log('|---|---|---|')
console.log(`| \`check()\` | ${check.toFixed(2)} µs | ${checkOpen.toFixed(2)} µs |`)
console.log(`| List the day with \`slots()\`, then search | ${list.toFixed(2)} µs | ${listOpen.toFixed(2)} µs |`)
console.log(`| \`check()\` is faster by | ${(list / check).toFixed(0)}× | ${(listOpen / checkOpen).toFixed(0)}× |`)
