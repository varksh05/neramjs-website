import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { HugeiconsIcon } from '@hugeicons/react';
import { BookOpen01Icon, PlayCircleIcon } from '@hugeicons/core-free-icons';
import { LogoWordmark } from '@/components/logo-mark';
import { GithubStars } from '@/components/github-stars';
import { Icon, type IconName } from '@/lib/icons';
import { appName } from './shared';

export function Logo() {
  return (
    <span className="flex items-center">
      <LogoWordmark size={26} />
      {/* நேரம் is shown; screen readers hear the name */}
      <span className="sr-only">{appName}</span>
    </span>
  );
}

/** Every package, for the Packages menu in the top bar. Same order and icons as the docs sidebar's switcher. */
const packages: { name: string; url: string; icon: IconName; description: string }[] = [
  { name: 'neramjs', url: '/docs', icon: 'Clock', description: 'Dates, time zones, formatting, intervals' },
  { name: '@neramjs/recur', url: '/docs/recur', icon: 'Repeat', description: 'Repeating events (RFC 5545)' },
  { name: '@neramjs/cron', url: '/docs/cron', icon: 'Timer', description: 'Cron schedules in any time zone' },
  { name: '@neramjs/slots', url: '/docs/slots', icon: 'CalendarCheck', description: 'Bookable times from opening hours' },
  { name: '@neramjs/calendar', url: '/docs/calendar', icon: 'Calendar', description: 'Month grids and zone clock changes' },
  { name: '@neramjs/ical', url: '/docs/ical', icon: 'Download', description: 'Read and write .ics files' },
  { name: '@neramjs/natural', url: '/docs/natural', icon: 'Text', description: 'Dates in plain words' },
];

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
    },
    links: [
      { text: 'Docs', url: '/docs', active: 'nested-url', icon: <HugeiconsIcon icon={BookOpen01Icon} /> },
      {
        type: 'menu',
        text: 'Packages',
        items: [
          ...packages.map((p) => ({
            text: p.name,
            url: p.url,
            description: p.description,
            icon: <Icon name={p.icon} />,
            active: 'none' as const,
          })),
          {
            text: 'Which package do I need?',
            url: '/docs/choosing-a-package',
            description: 'Compare them, and see how they fit together',
            icon: <Icon name="Exchange" />,
          },
        ],
      },
      { text: 'Playground', url: '/playground', icon: <HugeiconsIcon icon={PlayCircleIcon} /> },
      // GitHub link with the star count in the home navbar; the docs layout moves it next to the theme switch
      { type: 'custom', secondary: true, children: <GithubStars /> },
    ],
  };
}
