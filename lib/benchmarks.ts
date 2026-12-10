import type { Bar } from '@/components/bar-chart';

/**
 * The booking-app benchmark: the date code a clinic's booking app runs on each request (scripts/bench-app/), in
 * America/New_York, on 400 different dates over 2027–2028. Milliseconds per 1,000 requests, median of 7 runs
 * averaged over 3 processes per library. Apple M4, Node 24.20; neramjs 0.5.0, @neramjs/recur 0.3.4,
 * @neramjs/slots 0.3.3, Luxon 3.7.2, Day.js 1.11.23 with utc + timezone, date-fns 4.4.0 with @date-fns/tz 1.5.0.
 * From `npm run bench:app`; sizes from `npm run bench:size`. Shown on the home page and on /docs/benchmarks:
 * update both captions if these change.
 */
export const benchmarks = {
  /** 35 appointments (UTC ISO strings from the database) shown in the clinic's zone. */
  showWeek: [
    { label: 'neramjs', value: 12.5, highlight: true },
    { label: 'Luxon', value: 160 },
    { label: 'date-fns + tz', value: 213 },
    { label: 'Day.js', value: 1060 },
  ],
  /** A wall time a visitor picked, stored as UTC, with its weekday. */
  book: [
    { label: 'neramjs', value: 0.7, highlight: true },
    { label: 'date-fns + tz', value: 7.2 },
    { label: 'Luxon', value: 8.1 },
    { label: 'Day.js', value: 9.5 },
  ],
  /** The 16 half-hour slots from 09:00 to 17:00 on one date. */
  daySlots: [
    { label: 'neramjs', value: 1.3, highlight: true },
    { label: '@neramjs/slots', value: 2.1, highlight: true, note: 'from opening hours' },
    { label: 'Day.js', value: 12 },
    { label: 'date-fns + tz', value: 45 },
    { label: 'Luxon', value: 135 },
  ],
  /** A 09:00 session every week for a year (52 dates), as UTC. */
  weeklySeries: [
    { label: 'neramjs', value: 31, highlight: true },
    { label: '@neramjs/recur', value: 51, highlight: true, note: 'RFC 5545 rule' },
    { label: 'Day.js', value: 60, note: '45% wrong' },
    { label: 'date-fns + tz', value: 297 },
    { label: 'Luxon', value: 384 },
  ],
  /** KB gzipped: the booking app's date code, bundled with esbuild (minified, ESM, browser). */
  bundleSize: [
    { label: 'Day.js + plugins', value: 5.2 },
    { label: 'date-fns + tz', value: 7.5 },
    { label: 'neramjs', value: 17.3, highlight: true },
    { label: 'Luxon', value: 22.2 },
    { label: 'neramjs + packages', value: 35.1, highlight: true, note: 'recur + slots' },
  ],
  /** KB gzipped: neramjs with each optional package. */
  packageSize: [
    { label: 'neramjs', value: 17.1, highlight: true },
    { label: '+ @neramjs/cron', value: 19.7, highlight: true },
    { label: '+ @neramjs/recur', value: 23.7, highlight: true },
    { label: '+ @neramjs/slots', value: 28.1, highlight: true },
  ],
} satisfies Record<string, Bar[]>;

/** Wrong answers in the booking-app benchmark, out of every answer each library gave. */
export const wrongAnswers = { dayjsWeeklySeries: { wrong: 9440, of: 20800 } };

/**
 * Single operations, milliseconds for 10,000 (lower is better), on 1,000 different instants in America/New_York.
 * Every result is turned into a number before the timer stops, so no library can defer work. Median of 7
 * (Apple M4, Node 24.20, neramjs 0.5.0). From `npm run bench:libraries`.
 */
export const singleOps = [
  { op: 'Parse an ISO string', neramjs: 0.78, luxon: 12, dayjs: 2.3, datefns: 6.8 },
  { op: "Format 'YYYY-MM-DD HH:mm:ss'", neramjs: 2.3, luxon: 8.4, dayjs: 9.5, datefns: 11 },
  { op: 'Add 1 day', neramjs: 0.86, luxon: 12, dayjs: 5.7, datefns: 0.85 },
  { op: 'Start of month', neramjs: 1.2, luxon: 4.5, dayjs: 2.1, datefns: 1.0 },
  { op: 'Difference in days', neramjs: 3.2, luxon: 59, dayjs: 3.2, datefns: 15 },
  { op: 'Convert to a time zone', neramjs: 1.0, luxon: 25, dayjs: 276, datefns: 16 },
  { op: 'Convert to a time zone, a new day every call', neramjs: 14, luxon: 27, dayjs: 280, datefns: 16 },
  { op: 'Parse a wall time in a time zone', neramjs: 2.5, luxon: 74, dayjs: 91, datefns: 51 },
  { op: 'Parse a wall time in a time zone, a new day every call', neramjs: 19, luxon: 78, dayjs: 95, datefns: 56 },
  { op: 'In a time zone: add 1 day and format', neramjs: 4.9, luxon: 67, dayjs: 15, datefns: 95 },
  { op: 'In a time zone: start of day', neramjs: 2.4, luxon: 49, dayjs: 307, datefns: 50 },
];

/** Milliseconds for 10,000 conversions to a time zone, for the home page chart. */
export const timeZoneOpsChart: Bar[] = [
  { label: 'neramjs', value: 1.0, highlight: true },
  { label: 'date-fns + tz', value: 16 },
  { label: 'Luxon', value: 25 },
  { label: 'Day.js', value: 277 },
];

/** Scenario checks the booking app ran against neramjs. */
export const scenarioChecks = { passed: 60, total: 60 };

