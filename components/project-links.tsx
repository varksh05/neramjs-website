import { HugeiconsIcon } from '@hugeicons/react';
import { GithubIcon, NpmIcon } from '@hugeicons/core-free-icons';
import { npmUrl, repoUrl } from '@/lib/shared';
import { cn } from '@/lib/cn';

const links = [
  { href: repoUrl, label: 'neramjs on GitHub', icon: GithubIcon },
  { href: npmUrl, label: 'neramjs on npm', icon: NpmIcon },
];

/** Icon links to the repository and the npm package, for the docs sidebar's bottom bar. */
export function ProjectLinks({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {links.map(({ href, label, icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={label}
          title={label}
          className="inline-flex size-8 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <HugeiconsIcon icon={icon} className="size-[18px]" />
        </a>
      ))}
    </div>
  );
}
