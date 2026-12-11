import { cn } from '@/lib/cn';
import Link from 'next/link';
import { DynamicCodeBlock } from 'fumadocs-ui/components/dynamic-codeblock';
import { HugeiconsIcon } from '@hugeicons/react';
import { SiGithub, SiGithubsponsors, SiNpm } from 'react-icons/si';
import {
  ArrowRight02Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  FlashIcon,
  MinusSignCircleIcon,
  Package01Icon,
  PlayIcon,
} from '@hugeicons/core-free-icons';
import { Icon, type IconName } from '@/lib/icons';
import { author, npmUrl, repoUrl, sponsorUrl } from '@/lib/shared';
import { GithubStars } from '@/components/github-stars';
import { BarChart } from '@/components/bar-chart';
import { CountUp } from '@/components/count-up';
import { Flow } from '@/components/flow';
import { benchmarks, timeZoneOpsChart } from '@/lib/benchmarks';

const heroCode = `import { neram } from 'neramjs'

const d = neram('2026-12-04T09:00:00Z')

d.tz('Asia/Kolkata').format('LLLL')
// → 'Friday, December 4, 2026 at 2:30 PM'

d.add(1, 'month').format('YYYY-MM-DD')
// → '2027-01-04'`;

const features = [
  {
    title: 'Real time zones',
    icon: 'TimeZone' as IconName,
    body: 'Every IANA zone, with daylight saving handled the way Temporal does it. Offsets are cached per day, so converting is 16–25× faster than date-fns and Luxon.',
    href: '/docs/time-zones',
  },
  {
    title: 'Every language',
    icon: 'Translate' as IconName,
    body: 'Format, parse and show relative time in any locale the runtime knows. No locale files to import.',
    href: '/docs/locales',
  },
  {
    title: 'Business days',
    icon: 'Briefcase' as IconName,
    body: 'Skip weekends and holidays, with weekends that follow the locale: Friday and Saturday where that is the weekend.',
    href: '/docs/business-days',
  },
  {
    title: 'Durations',
    icon: 'Timer' as IconName,
    body: 'Lengths of time with ISO 8601 parsing, arithmetic and formatting, and text such as "2 hours" in any language.',
    href: '/docs/durations',
  },
  {
    title: 'Server and browser agree',
    icon: 'Server' as IconName,
    body: 'Week rules and date math are computed by neramjs itself, so what you store never depends on the runtime.',
    href: '/docs/backend-and-frontend',
  },
  {
    title: 'Easy to switch',
    icon: 'Migrate' as IconName,
    body: 'The Day.js API with a few intentional differences, and plugins built in. Step-by-step guides for Day.js, Moment.js, Luxon and date-fns.',
    href: '/docs/migrating-from-dayjs',
  },
];

/** The optional packages, each with its own docs section. Sizes from npm run bench:size. */
const packages = [
  {
    name: 'neramjs',
    icon: 'Clock' as IconName,
    size: '17.1 KB',
    body: 'Dates, time zones, formatting, durations and business days. Everything else builds on it.',
    href: '/docs',
  },
  {
    name: '@neramjs/recur',
    icon: 'Repeat' as IconName,
    size: '+6.6 KB',
    body: 'Calendar repeat rules (RFC 5545), as in Google Calendar and Outlook. Store the rule, list its dates when you need them.',
    href: '/docs/recur',
  },
  {
    name: '@neramjs/cron',
    icon: 'Timer' as IconName,
    size: '+2.6 KB',
    body: 'Five- and six-field cron with L, W and #, run in the zone you name, so 9:00 stays 9:00.',
    href: '/docs/cron',
  },
  {
    name: '@neramjs/slots',
    icon: 'CalendarCheck' as IconName,
    size: '+11.1 KB',
    body: 'Bookable slots from opening hours. Check a time in under a microsecond, with the same config in the browser and on the server.',
    href: '/docs/slots',
  },
  {
    name: '@neramjs/calendar',
    icon: 'Calendar' as IconName,
    size: '+1.4 KB',
    body: 'Month grids for calendar UIs in any zone and locale, and when a zone\'s clocks change next.',
    href: '/docs/calendar',
  },
  {
    name: '@neramjs/ical',
    icon: 'Download' as IconName,
    size: '+8.3 KB',
    body: 'Read and write .ics files from Google Calendar, Outlook and Apple Calendar, repeats and Windows zone names included.',
    href: '/docs/ical',
  },
  {
    name: '@neramjs/natural',
    icon: 'Text' as IconName,
    size: '+4.6 KB',
    body: 'Dates in plain words, like "tomorrow at 3pm" or "fri 2–4pm", with the words matched and whether they were ambiguous.',
    href: '/docs/natural',
  },
];

/** From the booking-app benchmark on /docs/benchmarks (npm run bench:app and bench:size). */
const stats = [
  {
    icon: FlashIcon,
    value: 85,
    suffix: '×',
    label: 'faster than Day.js at showing a week of appointments. 17× faster than date-fns, 13× than Luxon.',
  },
  {
    icon: Package01Icon,
    value: 17.1,
    decimals: 1,
    suffix: ' KB',
    label: 'gzipped, with no dependencies and no locale files to import',
  },
  {
    icon: CheckmarkCircle02Icon,
    value: 41600,
    label: 'booking times checked across daylight-saving changes. neramjs got every one right.',
  },
];

type Support = 'yes' | 'partial' | 'no';
const libraries = ['neramjs', 'Luxon', 'Day.js', 'date-fns'] as const;
const comparison: { feature: string; cells: [Support, string][] }[] = [
  {
    feature: 'Time zones',
    cells: [['yes', 'built in'], ['yes', 'built in'], ['partial', 'two plugins'], ['partial', '@date-fns/tz']],
  },
  {
    feature: 'Every language',
    cells: [['yes', 'any Intl locale'], ['yes', 'any Intl locale'], ['partial', 'import locale files'], ['partial', 'import locales']],
  },
  {
    feature: 'Repeat rules (RFC 5545)',
    cells: [['yes', '@neramjs/recur'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Cron',
    cells: [['yes', '@neramjs/cron'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Booking slots',
    cells: [['yes', '@neramjs/slots'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Month calendar grids',
    cells: [['yes', '@neramjs/calendar'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Calendar files (.ics)',
    cells: [['yes', '@neramjs/ical'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Dates in plain words',
    cells: [['yes', '@neramjs/natural'], ['no', '–'], ['no', '–'], ['no', '–']],
  },
  {
    feature: 'Intervals',
    cells: [['yes', 'built in'], ['yes', 'built in'], ['no', '–'], ['partial', 'functions']],
  },
  {
    feature: 'Business days',
    cells: [['yes', 'holidays, locale weekends'], ['no', '–'], ['no', '–'], ['partial', 'Sat–Sun only']],
  },
  {
    feature: "'2026-02-30' is invalid",
    cells: [['yes', 'invalid'], ['yes', 'invalid'], ['no', 'rolls over'], ['yes', 'invalid']],
  },
];

function SupportCell({ support, text, ours }: { support: Support; text: string; ours?: boolean }) {
  const icon = support === 'yes' ? CheckmarkCircle02Icon : support === 'partial' ? MinusSignCircleIcon : Cancel01Icon;
  const label = support === 'yes' ? 'Yes' : support === 'partial' ? 'Partly' : 'No';
  return (
    <span className="inline-flex items-center gap-2">
      <HugeiconsIcon
        icon={icon}
        size={18}
        className={support !== 'yes' ? 'text-fd-muted-foreground' : ours ? 'text-fd-primary' : 'text-fd-foreground'}
        aria-hidden="true"
      />
      <span className="sr-only">{label}: </span>
      <span className={support === 'yes' ? 'text-fd-foreground' : 'text-fd-muted-foreground'}>{text}</span>
    </span>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  link,
}: {
  id: string;
  eyebrow: string;
  title: string;
  link?: { href: string; text: string };
}) {
  return (
    <div className="mb-6 flex flex-col items-center gap-x-6 gap-y-2 text-center sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:text-left">
      <div>
        <p className="text-sm font-medium text-fd-primary">{eyebrow}</p>
        <h2 id={id} className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
          {title}
        </h2>
      </div>
      {link && (
        <Link href={link.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary hover:underline">
          {link.text}
          <HugeiconsIcon icon={ArrowRight02Icon} size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-16 pb-12 md:pt-24 lg:grid-cols-[1fr_1.1fr]">
        {/* centred on phones, left-aligned from sm */}
        <div className="text-center sm:text-left">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border bg-fd-card px-3 py-1 text-sm text-fd-muted-foreground">
            <span lang="ta">நேரம்</span>
            <span aria-hidden="true">·</span>
            <span>neram means &ldquo;time&rdquo; in Tamil</span>
          </p>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Dates, time zones and recurring events.{' '}
            <span className="text-fd-primary">Install only what you use.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-fd-muted-foreground sm:mx-0">
            A fast date library for JavaScript and TypeScript: real time zones and every language, with a familiar,
            chainable API. Add repeat rules, cron or booking slots as small packages when your app needs them.
          </p>
          {/* the buttons and the install row share one width: the buttons' width from sm, full width on phones */}
          <div className="mt-8 flex flex-col gap-3 sm:w-fit">
            {/* on phones: Get started full width, then Try it and GitHub side by side */}
            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <Link
                href="/docs"
                className="col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-fd-primary px-5 py-2.5 font-medium text-fd-primary-foreground transition-opacity hover:opacity-90 sm:col-span-1"
              >
                Get started
                <HugeiconsIcon icon={ArrowRight02Icon} size={18} />
              </Link>
              <Link
                href="/playground"
                className="inline-flex items-center justify-center gap-2 rounded-lg border bg-fd-card px-5 py-2.5 font-medium transition-colors hover:bg-fd-accent"
              >
                <HugeiconsIcon icon={PlayIcon} size={18} />
                Try it
              </Link>
              <a
                href={repoUrl}
                className="inline-flex items-center justify-center gap-2 rounded-lg border bg-fd-card px-5 py-2.5 font-medium transition-colors hover:bg-fd-accent"
              >
                <SiGithub size={18} aria-hidden="true" />
                GitHub
              </a>
            </div>
            <div className="flex items-center gap-3 text-left">
              <div className="min-w-0 flex-1">
                <DynamicCodeBlock lang="bash" code="npm i neramjs" />
              </div>
              <a
                href={npmUrl}
                aria-label="neramjs on npm"
                title="neramjs on npm"
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border bg-fd-card text-fd-muted-foreground transition-colors hover:border-fd-primary/50 hover:bg-fd-accent hover:text-fd-foreground"
              >
                <SiNpm size={26} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
        <div className="min-w-0">
          <DynamicCodeBlock lang="js" code={heroCode} />
          <Link
            href="/playground"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary hover:underline"
          >
            <HugeiconsIcon icon={PlayIcon} size={16} />
            Run this and more in the playground
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-16" aria-label="At a glance">
        <ul className="grid gap-px overflow-hidden rounded-2xl border bg-fd-border sm:grid-cols-3">
          {stats.map((s) => (
            <li key={s.label} className="flex flex-col items-center bg-fd-card p-5 text-center sm:items-start sm:text-left">
              <HugeiconsIcon icon={s.icon} size={22} className="text-fd-primary" aria-hidden="true" />
              <div className="mt-3 text-3xl font-bold tracking-tight">
                <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </div>
              <div className="mt-1 text-sm text-fd-muted-foreground">{s.label}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20" aria-labelledby="features-heading">
        <SectionHeading id="features-heading" eyebrow="What you get" title="Everything dates need, in one import" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Link
              key={f.title}
              href={f.href}
              className="group flex flex-col items-center rounded-2xl border bg-fd-card p-6 text-center transition-colors hover:border-fd-primary/50 hover:bg-fd-accent sm:items-start sm:text-left"
            >
              <span className="mb-4 inline-flex rounded-lg border bg-fd-background p-2 text-fd-primary">
                <Icon name={f.icon} />
              </span>
              <h3 className="flex items-center gap-1.5 font-semibold">
                {f.title}
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={16}
                  aria-hidden="true"
                  className="text-fd-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                />
              </h3>
              <p className="mt-2 text-sm text-fd-muted-foreground">{f.body}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20" aria-labelledby="packages-heading">
        <SectionHeading id="packages-heading" eyebrow="Packages" title="Add only what your app needs" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((p, i) => (
            <Link
              key={p.name}
              href={p.href}
              className={cn(
                'group flex flex-col rounded-2xl border bg-fd-card p-6 transition-colors hover:border-fd-primary/50 hover:bg-fd-accent',
                i === 0 && 'sm:col-span-2 lg:col-span-3',
              )}
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="inline-flex rounded-lg border bg-fd-background p-2 text-fd-primary">
                  <Icon name={p.icon} />
                </span>
                <span className="text-xs tabular-nums text-fd-muted-foreground">{p.size} gzipped</span>
              </div>
              <h3 className="flex items-center gap-1.5 font-mono text-sm font-semibold">
                {p.name}
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={16}
                  aria-hidden="true"
                  className="text-fd-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                />
              </h3>
              <p className="mt-2 text-sm text-fd-muted-foreground">{p.body}</p>
            </Link>
          ))}
        </div>
        <Flow
          title="How they fit together"
          steps={[
            { label: 'neramjs', note: 'dates, time zones, formatting. Required by every package.' },
            [
              {
                group: 'Scheduling',
                items: [
                  { label: '@neramjs/recur', note: 'when events repeat' },
                  { label: '@neramjs/cron', note: 'when jobs run' },
                  { label: '@neramjs/slots', note: 'bookable times' },
                ],
              },
              {
                group: 'Calendars',
                items: [
                  { label: '@neramjs/calendar', note: 'month grids, clock changes' },
                  { label: '@neramjs/ical', note: '.ics files, uses recur' },
                  { label: '@neramjs/natural', note: 'dates in plain words' },
                ],
              },
            ],
            { label: 'Your app', note: 'storage, jobs, payments', muted: true },
          ]}
          caption="Each package is a separate install with neramjs as a peer dependency, so your app shares one copy of it."
        />
        <Link href="/docs/ecosystem#a-full-example" className="inline-flex items-center gap-1.5 text-sm font-medium text-fd-primary hover:underline">
          See recur, cron and slots in one clinic-booking example
          <HugeiconsIcon icon={ArrowRight02Icon} size={16} aria-hidden="true" />
        </Link>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20" aria-labelledby="compare-heading">
        <SectionHeading
          id="compare-heading"
          eyebrow="How it compares"
          title="Next to Luxon, Day.js and date-fns"
          link={{ href: '/docs/comparison', text: 'Full comparison' }}
        />
        {/* relative: the sr-only labels in the cells are absolutely positioned, and would otherwise escape the
            scroll box and widen the page on phones */}
        <div className="relative overflow-x-auto rounded-2xl border bg-fd-card">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-b text-start">
                <th scope="col" className="p-4 text-start font-medium text-fd-muted-foreground">
                  <span className="sr-only">Feature</span>
                </th>
                {libraries.map((lib) => (
                  <th
                    key={lib}
                    scope="col"
                    className={`p-4 text-start font-semibold ${lib === 'neramjs' ? 'text-fd-primary' : ''}`}
                  >
                    {lib}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.feature} className="border-b last:border-b-0">
                  <th scope="row" className="p-4 text-start font-medium">
                    {row.feature}
                  </th>
                  {row.cells.map(([support, text], i) => (
                    <td key={libraries[i]} className={`p-4 ${i === 0 ? 'bg-fd-primary/5' : ''}`}>
                      <SupportCell support={support} text={text} ours={i === 0} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="p-4 text-start font-medium">
                  Size, gzipped, to convert and format a date
                </th>
                <td className="bg-fd-primary/5 p-4 tabular-nums">17.1 KB</td>
                <td className="p-4 tabular-nums text-fd-muted-foreground">22.0 KB</td>
                <td className="p-4 tabular-nums text-fd-muted-foreground">5.0 KB</td>
                <td className="p-4 tabular-nums text-fd-muted-foreground">7.2 KB</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-center text-xs text-fd-muted-foreground sm:text-left">
          Size of a time-zone conversion and format, bundled with esbuild. Day.js and date-fns are smaller for that one
          task; neramjs stays the same size as you use more of it. Luxon, Day.js and date-fns have years of production
          use; neramjs is new.
        </p>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-20" aria-labelledby="speed-heading">
        <SectionHeading
          id="speed-heading"
          eyebrow="Speed"
          title="Fastest where dates get hard: time zones"
          link={{ href: '/docs/performance', text: 'All numbers and method' }}
        />
        <div className="grid gap-x-4 lg:grid-cols-2">
          <BarChart
            title="Convert to a time zone"
            unit="ms"
            lowerIsBetter
            digits={1}
            worse="slower"
            bars={timeZoneOpsChart}
            caption="Milliseconds for 10,000 conversions, on 1,000 different dates in America/New_York."
          />
          <BarChart
            title="Booking app: show a week of appointments"
            unit="ms"
            lowerIsBetter
            digits="auto"
            worse="slower"
            bars={benchmarks.showWeek}
            caption="Milliseconds per 1,000 requests, each showing 35 appointments in America/New_York, on 400 different dates."
          />
        </div>
        <p className="text-center text-sm text-fd-muted-foreground sm:text-left">
          For plain date math the gap is smaller: date-fns is as fast at adding days and faster at start of month.
          Measured on an Apple M4 with Node 24.{' '}
          <Link href="/docs/benchmarks" className="font-medium text-fd-primary hover:underline">
            See the booking-app benchmark
          </Link>
          .
        </p>
      </section>

      <section className="mx-auto w-full max-w-6xl px-6 pb-24" aria-labelledby="start-heading">
        <div className="flex flex-col items-center gap-6 rounded-2xl border bg-fd-card p-8 text-center sm:items-start sm:text-left md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="start-heading" className="text-2xl font-bold tracking-tight">
              Start in a minute
            </h2>
            <p className="mx-auto mt-2 max-w-md text-fd-muted-foreground sm:mx-0">
              One install for dates, with no plugins to register and no locale files to import. Add recur, cron or
              slots when you need them.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 text-left md:w-auto md:min-w-80">
            <DynamicCodeBlock lang="bash" code="npm i neramjs" />
            {/* full-width buttons on phones, side by side from sm */}
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/docs"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-fd-primary px-5 py-2.5 font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
              >
                Read the docs
                <HugeiconsIcon icon={ArrowRight02Icon} size={18} />
              </Link>
              <Link
                href="/playground"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border bg-fd-background px-5 py-2.5 font-medium transition-colors hover:bg-fd-accent"
              >
                <HugeiconsIcon icon={PlayIcon} size={18} />
                Open the playground
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="flex flex-col items-center gap-3 border-t py-8 text-center text-sm text-fd-muted-foreground">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <GithubStars />
          <a
            href={npmUrl}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
          >
            <SiNpm size={16} aria-hidden="true" />
            neramjs on npm
          </a>
          <a
            href={sponsorUrl}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
          >
            <SiGithubsponsors size={16} aria-hidden="true" className="text-pink-500" />
            Sponsor
          </a>
        </div>
        <p className="flex items-center gap-1.5">
          MIT licensed · Made by
          <a
            href={author.githubUrl}
            className="inline-flex items-center gap-1.5 rounded-full py-0.5 pr-2 pl-0.5 font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
            <img src={author.avatarUrl} alt="" width={24} height={24} className="size-6 rounded-full border" />
            {author.name}
          </a>
        </p>
      </footer>
    </main>
  );
}
