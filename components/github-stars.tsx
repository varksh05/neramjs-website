import { gitConfig, repoUrl } from '@/lib/shared';
import { cn } from '@/lib/cn';

/**
 * Badgely.dev's repo-header button (GitHub mark, repo name, live star count). One image per theme,
 * so it follows the site's theme toggle rather than the visitor's system setting.
 */
function buttonBadge(theme: 'light' | 'dark', label?: string) {
  const params = new URLSearchParams({ theme });
  if (label !== undefined) params.set('label', label);
  return `https://badgely.dev/github/button/${gitConfig.user}/${gitConfig.repo}?${params}`;
}

/** The repository link: a Badgely.dev star button. `label` replaces the repo name on the button. */
export function GithubStars({ className, label }: { className?: string; label?: string }) {
  const alt = `${gitConfig.user}/${gitConfig.repo} on GitHub`;
  return (
    <a
      href={repoUrl}
      target="_blank"
      rel="noreferrer noopener"
      className={cn('inline-flex shrink-0 rounded-lg transition-opacity hover:opacity-80', className)}
    >
      <img src={buttonBadge('light', label)} alt={alt} height={30} className="block h-[30px] w-auto dark:hidden" />
      <img src={buttonBadge('dark', label)} alt={alt} height={30} className="hidden h-[30px] w-auto dark:block" />
    </a>
  );
}
