import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { HugeiconsIcon } from '@hugeicons/react';
import { BookOpen01Icon, PlayCircleIcon } from '@hugeicons/core-free-icons';
import { LogoWordmark } from '@/components/logo-mark';
import { GithubStars } from '@/components/github-stars';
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

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Logo />,
    },
    links: [
      { text: 'Docs', url: '/docs', active: 'nested-url', icon: <HugeiconsIcon icon={BookOpen01Icon} /> },
      { text: 'Playground', url: '/playground', icon: <HugeiconsIcon icon={PlayCircleIcon} /> },
      // GitHub link with the star count in the home navbar; the docs layout moves it next to the theme switch
      { type: 'custom', secondary: true, children: <GithubStars /> },
    ],
  };
}
