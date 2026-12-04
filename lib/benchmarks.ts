import type { Bar } from '@/components/bar-chart';

/**
 * Results of the booking-app benchmark (Apple M4, Node 24.20; neramjs 0.2.0, Luxon 3.7.2, Day.js 1.11.23 with
 * utc + timezone, date-fns 4.4.0 with @date-fns/tz 1.5.0). Median of 5 runs of 10,000 iterations, averaged over
 * 3 processes. Shown on the home page and on /docs/benchmarks; update both captions if these change.
 */
export const benchmarks = {
  parseFormat: [
    { label: 'neramjs', value: 4.8, highlight: true },
    { label: 'Day.js', value: 14.8 },
    { label: 'date-fns', value: 16.0 },
    { label: 'Luxon', value: 27.7 },
  ],
  timeZone: [
    { label: 'neramjs', value: 4.4, highlight: true },
    { label: 'Luxon', value: 45.8 },
    { label: 'date-fns + tz', value: 55.8 },
    { label: 'Day.js', value: 279.1 },
  ],
  weeklyDates: [
    { label: 'neramjs', value: 0.31, highlight: true },
    { label: 'date-fns', value: 0.72 },
    { label: 'Day.js', value: 1.27 },
    { label: 'Luxon', value: 1.39 },
  ],
  bundleSize: [
    { label: 'Day.js + plugins', value: 4.9 },
    { label: 'date-fns + tz', value: 7.0 },
    { label: 'neramjs', value: 13.7, highlight: true },
    { label: 'neramjs + recur', value: 20.1, highlight: true },
    { label: 'Luxon', value: 21.5 },
  ],
} satisfies Record<string, Bar[]>;

/**
 * Single operations, milliseconds for 10,000 (lower is better), on 1,000 different instants in America/New_York.
 * Every result is turned into a number before the timer stops, so no library can defer work. Median of 7
 * (Apple M4, Node 24.20, neramjs 0.2.2). From `npm run bench:libraries`.
 */
export const singleOps = [
  { op: 'Parse an ISO string', neramjs: 0.79, luxon: 13, dayjs: 2.3, datefns: 6.8 },
  { op: "Format 'YYYY-MM-DD HH:mm:ss'", neramjs: 2.3, luxon: 8.5, dayjs: 9.7, datefns: 11 },
  { op: 'Add 1 day', neramjs: 0.9, luxon: 12, dayjs: 5.7, datefns: 0.88 },
  { op: 'Start of month', neramjs: 1.2, luxon: 4.6, dayjs: 2.2, datefns: 1.0 },
  { op: 'Difference in days', neramjs: 3.4, luxon: 60, dayjs: 3.2, datefns: 15 },
  { op: 'Convert to a time zone', neramjs: 1.2, luxon: 25, dayjs: 285, datefns: 16 },
  { op: 'Convert to a time zone, a new day every call', neramjs: 14, luxon: 27, dayjs: 280, datefns: 16 },
  { op: 'Parse a wall time in a time zone', neramjs: 2.6, luxon: 74, dayjs: 91, datefns: 51 },
  { op: 'Parse a wall time in a time zone, a new day every call', neramjs: 20, luxon: 78, dayjs: 95, datefns: 55 },
  { op: 'In a time zone: add 1 day and format', neramjs: 4.8, luxon: 67, dayjs: 15, datefns: 94 },
  { op: 'In a time zone: start of day', neramjs: 2.4, luxon: 50, dayjs: 307, datefns: 50 },
];

/** Milliseconds for 10,000 conversions to a time zone, for the home page chart. */
export const timeZoneOpsChart: Bar[] = [
  { label: 'neramjs', value: 1.2, highlight: true },
  { label: 'date-fns + tz', value: 16 },
  { label: 'Luxon', value: 25 },
  { label: 'Day.js', value: 285 },
];

/** Scenario checks the booking app ran against neramjs. */
export const scenarioChecks = { passed: 60, total: 60 };

