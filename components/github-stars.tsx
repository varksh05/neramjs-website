import { fetchRepositoryInfo } from 'fumadocs-ui/components/github-info';
import { SiGithub } from 'react-icons/si';
import { gitConfig, repoUrl } from '@/lib/shared';
import { cn } from '@/lib/cn';
import { StarCount } from '@/components/star-count';

/**
 * The repository link with its star count, read from the GitHub API when the site is built and
 * refreshed in the visitor's browser on each page view (StarCount).
 * If GitHub can't be reached (rate limits, offline builds) it is still a plain GitHub link.
 */
export async function GithubStars({ className, label }: { className?: string; label?: string }) {
  let stars: number | undefined;
  try {
    ({ stars } = await fetchRepositoryInfo({
      owner: gitConfig.user,
      repo: gitConfig.repo,
      token: process.env.GITHUB_TOKEN,
      fetchOptions: { cache: 'force-cache' },
    }));
  } catch {
    stars = undefined;
  }
  return (
    <a
      href={repoUrl}
      target="_blank"
      rel="noreferrer noopener"
      className={cn(
        'inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground',
        className,
      )}
    >
      <SiGithub className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{label ?? `${gitConfig.user}/${gitConfig.repo}`}</span>
      <StarCount repo={`${gitConfig.user}/${gitConfig.repo}`} initial={stars} />
    </a>
  );
}
