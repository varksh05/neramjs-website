/** The package an example shows, in the order the playground's picker lists them. */
export const exampleGroups = [
  'neramjs',
  '@neramjs/recur',
  '@neramjs/cron',
  '@neramjs/slots',
  '@neramjs/calendar',
  '@neramjs/ical',
  '@neramjs/natural',
] as const;

export interface Example {
  id: string;
  title: string;
  group: (typeof exampleGroups)[number];
  code: string;
}

export const examples: Example[] = [
  {
    id: 'time-zones',
    title: 'Time zones',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

// A time stored in your database (UTC)
const stored = '2026-12-04T09:00:00.000Z'

// Show it to users in their own zones
for (const tz of ['Asia/Kolkata', 'America/New_York', 'Europe/London', 'Asia/Tokyo']) {
  console.log(tz.padEnd(18), neram(stored).tz(tz).format('ddd D MMM, h:mm A z'))
}

// Save a time a user picked in their zone
const picked = neram.tz('2026-12-04 18:30', 'Asia/Kolkata')
console.log(picked.toISOString())
console.log(picked.toZonedISOString())

// Your own zone, detected by the browser
console.log('You are in', neram.guess())
`,
  },
  {
    id: 'date-math',
    title: 'Date math',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

const d = neram.utc('2026-01-31 10:00')

console.log(d.add(1, 'month').format('YYYY-MM-DD'))       // Feb 28: stays in the month
console.log(d.add({ days: 2, hours: 3 }).format('YYYY-MM-DD HH:mm'))
console.log(d.startOf('isoWeek').format('dddd YYYY-MM-DD'))
console.log(d.endOf('month').format('YYYY-MM-DD HH:mm:ss'))

// Daylight saving: days keep the clock time, hours are elapsed time
const ny = neram.tz('2026-03-07 09:00', 'America/New_York')
console.log(ny.add(1, 'day').format('YYYY-MM-DD HH:mm z'))
console.log(ny.add(24, 'hour').format('YYYY-MM-DD HH:mm z'))

// Compare and measure
const a = neram.utc('2026-12-04 10:00')
console.log(a.diff('2026-12-01', 'day'), a.diff('2026-12-01', 'day', true))
console.log(a.isBetween('2026-12-01', '2026-12-31'))
console.log(a.durationTo('2027-03-01').toISOString())
`,
  },
  {
    id: 'locales',
    title: 'Languages',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

const d = neram.utc('2026-12-04 14:30')

for (const locale of ['en', 'ta', 'hi', 'de', 'fr', 'ja', 'ar']) {
  console.log(locale.padEnd(3), d.locale(locale).format('LLLL'))
}

// Relative time in any language
const now = neram.utc('2026-12-04 12:00')
console.log(now.subtract(3, 'hour').from(now, { locale: 'ta' }))
console.log(now.add(1, 'day').from(now, { locale: 'es' }))

// Month and weekday names
const ld = neram.localeData('ta')
console.log(ld.months())
console.log(ld.weekdaysShort(d), 'first day of week:', ld.firstDayOfWeek())
`,
  },
  {
    id: 'recurring',
    title: 'Recurring events',
    group: '@neramjs/recur',
    code: `import { rrule } from '@neramjs/recur'

const standup = rrule({
  freq: 'weekly',
  byDay: ['MO', 'WE', 'FR'],
  dtstart: '2026-12-07 09:00',
  tz: 'Asia/Kolkata',
  until: '2027-06-30',
  exdate: ['2026-12-25 09:00'],
})

console.log(standup.toText())
console.log(standup.between('2026-12-21', '2026-12-31', { as: 'local' }))

// Store the rule, not every date
console.log(standup.toString())

// Last weekday of every month
const payday = rrule({
  freq: 'monthly',
  byDay: ['MO', 'TU', 'WE', 'TH', 'FR'],
  bySetPos: -1,
  dtstart: '2027-01-01 10:00',
  tz: 'UTC',
})
console.log(payday.all({ limit: 4, as: (d) => d.format('ddd D MMM YYYY') }))
`,
  },
  {
    id: 'cron',
    title: 'Cron',
    group: '@neramjs/cron',
    code: `import { cron } from '@neramjs/cron'

const job = cron('0 9 * * MON-FRI', { tz: 'Asia/Kolkata' })

console.log(job.take(3, { from: '2026-12-04 10:00', as: 'iso' }))
console.log(job.take(3, { from: '2026-12-04 10:00', as: 'zoned' }))

// Last day of the month, third Friday, nearest weekday to the 15th
console.log(cron('0 18 L * *', { tz: 'UTC' }).after('2027-02-01', { as: 'local' }))
console.log(cron('0 10 * * FRI#3', { tz: 'UTC' }).after('2026-12-01', { as: 'local' }))
console.log(cron('0 9 15W * *', { tz: 'UTC' }).take(3, { from: '2027-01-01', as: 'local' }))

// Rows ready to insert into a database
console.log(job.take(2, { from: '2026-12-04', as: 'record' }))
`,
  },
  {
    id: 'durations',
    title: 'Durations',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

console.log(neram.duration('PT1H30M').asMinutes())
console.log(neram.duration(5025000).format('H[h] mm[m]'))
console.log(neram.duration(90, 'minutes').normalize().toISOString())
console.log(neram.duration({ hours: 2 }).humanize(true))
console.log(neram.duration({ hours: 1, minutes: 30 }).toLocaleString('en'))
console.log(neram.duration({ hours: 1, minutes: 30 }).toLocaleString('de'))
`,
  },
  {
    id: 'business-days',
    title: 'Business days',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

const friday = neram.utc('2026-12-04')

console.log(friday.addBusinessDays(1).format('ddd D MMM'))
console.log(friday.addBusinessDays(3, { holidays: ['2026-12-08'] }).format('ddd D MMM'))
console.log(friday.businessDaysUntil('2026-12-31', { holidays: ['2026-12-25'] }))

// The weekend follows the locale: Friday and Saturday in Saudi Arabia
console.log(friday.locale('ar-SA').isWeekend(), friday.locale('en').isWeekend())
`,
  },
  {
    id: 'parsing',
    title: 'Parsing',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

console.log(neram('04/12/2026 3:15 PM', 'DD/MM/YYYY h:mm A').format('YYYY-MM-DD HH:mm'))
console.log(neram('4 décembre 2026', 'D MMMM YYYY', 'fr').format('YYYY-MM-DD'))
console.log(neram('2026-12-04T10:30[Asia/Tokyo]').format('YYYY-MM-DD HH:mm z'))

// Bad dates don't throw: check isValid()
console.log(neram('2026-02-30').isValid())
console.log(neram('nope').format())

// Bad settings do throw
try {
  neram().tz('Mars/Olympus_Mons')
} catch (e) {
  console.error(e.message)
}
`,
  },
  {
    id: 'slots',
    title: 'Booking slots',
    group: '@neramjs/slots',
    code: `import { createSlotEngine } from '@neramjs/slots'

// A clinic's opening hours, as plain JSON
const clinic = createSlotEngine({
  tz: 'Asia/Kolkata',
  duration: 30, gap: 10,
  hours: { 'mon-fri': ['09:00-13:00'], sat: ['10:00-12:00'] },
  breaks: { daily: ['11:00-11:15'] },
  holidays: ['2026-12-25'],
})
const now = '2026-12-07T08:00' // leave it out to use the current time

// Free slots on one day, in the clinic's time
console.log(clinic.slots('2026-12-08', '2026-12-09', { now, as: (d) => d.format('HH:mm') }).map((s) => s.start))

// Leave out booked times
const bookings = [{ start: '2026-12-08T09:40', end: '2026-12-08T10:10' }]
console.log(clinic.slots('2026-12-08', '2026-12-09', { now, bookings, as: (d) => d.format('HH:mm') }).map((s) => s.start))

// Can this time be booked? If not, why not?
console.log(clinic.check('2026-12-08T09:45', { now }).reason)
console.log(clinic.check('2026-12-25T10:00', { now }).reason)

// The next 3 free slots, shown in the visitor's zone
console.log(clinic.slots('2026-12-08T12:30', { now, limit: 3, as: (d) => d.tz('Europe/London').format('ddd HH:mm z') }).map((s) => s.start))
`,
  },
  {
    id: 'intervals',
    title: 'Intervals',
    group: 'neramjs',
    code: `import { neram } from 'neramjs'

// A meeting, from 09:00 up to (not including) 10:30
const meeting = neram.interval(neram.tz('2026-12-10 09:00', 'Asia/Kolkata'), neram.tz('2026-12-10 10:30', 'Asia/Kolkata'))
console.log(meeting.format('ddd HH:mm'))
console.log(meeting.length('minutes'), 'minutes')

// Does it clash with a call from 10:00 to 11:00?
const call = neram.interval(neram.tz('2026-12-10 10:00', 'Asia/Kolkata'), neram.tz('2026-12-10 11:00', 'Asia/Kolkata'))
console.log(meeting.overlaps(call), meeting.intersection(call).format('HH:mm'))

// Free time in a 09:00–17:00 day
const day = neram.interval(neram.tz('2026-12-10 09:00', 'Asia/Kolkata'), neram.tz('2026-12-10 17:00', 'Asia/Kolkata'))
console.log(day.difference(meeting, call).map((free) => free.format('HH:mm')))

// Split it into 2-hour blocks
console.log(day.splitBy({ hours: 2 }).map((block) => block.format('HH:mm')))
`,
  },
  {
    id: 'month-grid',
    title: 'Month grid',
    group: '@neramjs/calendar',
    code: `import { monthGrid, zoneInfo } from '@neramjs/calendar'

// December 2026 as a calendar, weeks starting on Monday (en-GB)
const grid = monthGrid('2026-12-10', { zone: 'Europe/London', locale: 'en-GB' })
console.log(grid.weekdays.map((d) => d.min).join(' '))
for (const week of grid.weeks) {
  console.log(week.map((d) => (d.inMonth ? String(d.day).padStart(2) : '  ')).join(' '))
}

// The same month in the US starts weeks on Sunday
console.log(monthGrid('2026-12-10', { zone: 'America/New_York', locale: 'en-US' }).weekdays[0].name)

// When do London's clocks change next?
const london = zoneInfo('Europe/London', '2026-12-10')
console.log(london.offsetText, london.abbreviation, london.usesDST)
console.log(london.next.at.format('YYYY-MM-DD HH:mm'), london.next.offsetBefore, '→', london.next.offsetAfter)
`,
  },
  {
    id: 'ics',
    title: '.ics files',
    group: '@neramjs/ical',
    code: `import { parseICS, toICS, occurrences } from '@neramjs/ical'

// An event exported from Outlook, with a Windows time-zone name
const file = [
  'BEGIN:VCALENDAR',
  'VERSION:2.0',
  'BEGIN:VEVENT',
  'UID:standup@example.com',
  'DTSTART;TZID=India Standard Time:20261207T093000',
  'DTEND;TZID=India Standard Time:20261207T094500',
  'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR;COUNT=6',
  'SUMMARY:Standup',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\\r\\n')

const cal = parseICS(file)
const standup = cal.events[0]
console.log(standup.summary, standup.zone, standup.start.format('ddd HH:mm'))
console.log(occurrences(standup, '2026-12-01', '2027-01-01').map((o) => o.start.format('ddd D MMM')))

// Write an event for "Add to calendar", in the organiser's zone
const launch = { uid: 'demo-1', summary: 'Launch', zone: 'Europe/London', start: '2026-12-15 15:00', end: '2026-12-15 16:00' }
console.log(toICS({ events: [launch] }, { now: '2026-12-10T00:00:00Z' }))
`,
  },
  {
    id: 'natural',
    title: 'Dates in plain words',
    group: '@neramjs/natural',
    code: `import { parseDate, findDates } from '@neramjs/natural'

// Fixed so the output is the same every day; leave ref out to use now
const opts = { ref: '2026-12-10 09:00', zone: 'Asia/Kolkata', locale: 'en-GB' }

for (const text of ['tomorrow at 3pm', 'next mon', 'in 2 hours', 'fri 2-4pm', 'end of month', '03/04']) {
  const r = parseDate(text, opts)
  const when = r.date ? r.date.format('ddd D MMM HH:mm') : r.interval.format('ddd D MMM HH:mm')
  console.log(text.padEnd(16), when, r.ambiguous ? '(ambiguous)' : '')
}

// Every date in a message, with where it is
const msg = 'Lunch with Meena tomorrow at 1pm, then call Sam next friday at 9'
console.log(findDates(msg, opts).map((r) => [r.text, r.index, r.ambiguous]))
`,
  },
];

export const defaultExample = examples[0];
