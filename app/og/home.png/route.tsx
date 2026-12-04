import { ogImage } from '@/lib/og';

export const dynamic = 'force-static';

/** The home page's share image, at /og/home.png (a .png path, so every host serves it as an image). */
export function GET() {
  return ogImage({
    title: 'Dates, time zones and recurring events for JavaScript',
    description: 'One import: real time zones, every Intl locale, durations, business days, and RRULE and cron.',
  });
}
