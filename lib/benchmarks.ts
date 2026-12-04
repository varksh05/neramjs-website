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
 * Single operations, millions per second (higher is better), on 1,000 different instants in America/New_York.
 * Every result is turned into a number before the timer stops, so no library can defer work. Average of 2 runs
 * of the median of 7 (Apple M4, Node 24.20; same library versions as above).
 */
export const singleOps = [
  { op: 'Parse an ISO string', neramjs: 12.7, luxon: 0.8, dayjs: 4.4, datefns: 1.49 },
  { op: "Format 'YYYY-MM-DD HH:mm:ss'", neramjs: 3.7, luxon: 1.13, dayjs: 1.01, datefns: 0.91 },
  { op: 'Add 1 day', neramjs: 12.4, luxon: 0.83, dayjs: 1.74, datefns: 11.9 },
  { op: 'Start of month', neramjs: 8.2, luxon: 2.2, dayjs: 4.7, datefns: 10.2 },
  { op: 'Difference in days', neramjs: 3.0, luxon: 0.17, dayjs: 3.2, datefns: 0.66 },
  { op: 'Convert to a time zone', neramjs: 9.1, luxon: 0.4, dayjs: 0.036, datefns: 0.62 },
  { op: 'Parse a wall time in a time zone', neramjs: 2.9, luxon: 0.14, dayjs: 0.11, datefns: 0.2 },
  { op: 'In a time zone: add 1 day and format', neramjs: 1.63, luxon: 0.15, dayjs: 0.66, datefns: 0.11 },
  { op: 'In a time zone: start of day', neramjs: 3.0, luxon: 0.2, dayjs: 0.03, datefns: 0.2 },
];

/** Time-zone conversions per second, for the home page chart. */
export const timeZoneOpsChart: Bar[] = [
  { label: 'neramjs', value: 9.1, highlight: true },
  { label: 'date-fns + tz', value: 0.62 },
  { label: 'Luxon', value: 0.4 },
  { label: 'Day.js', value: 0.036 },
];

/** Scenario checks the booking app ran against neramjs. */
export const scenarioChecks = { passed: 60, total: 60 };

/**
 * The booking app's time-zone test (10,000 parse + convert + format) as conversions per second, so it reads in
 * the same direction as timeZoneOpsChart: 10,000 / (ms / 1000), in millions.
 */
export const bookingTimeZoneOpsChart: Bar[] = benchmarks.timeZone.map((b) => ({
  ...b,
  value: Math.round((10_000 / (b.value / 1000) / 1e6) * 100) / 100,
}));
