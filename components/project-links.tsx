import { SiGithub, SiGithubsponsors, SiNpm } from 'react-icons/si';
import { npmUrl, repoUrl, sponsorUrl } from '@/lib/shared';
import { cn } from '@/lib/cn';

const links = [
  { href: repoUrl, label: 'neramjs on GitHub', Icon: SiGithub },
  { href: npmUrl, label: 'neramjs on npm', Icon: SiNpm },
  { href: sponsorUrl, label: 'Sponsor neramjs', Icon: SiGithubsponsors },
];

/** Icon links to the repository, the npm package and GitHub Sponsors, for the docs sidebar's bottom bar. Same icons as the home page. */
export function ProjectLinks({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-0.5', className)}>
      {links.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={label}
          title={label}
          className="inline-flex size-8 items-center justify-center rounded-md text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground"
        >
          <Icon size={18} aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
