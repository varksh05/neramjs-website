'use client';

import { useEffect, useState } from 'react';

let request: Promise<number | undefined> | undefined;

/** The current star count from the GitHub API, fetched once per page view and shared by every badge on the page. */
function latestStars(repo: string): Promise<number | undefined> {
  request ??= (async () => {
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return undefined;
      const stars = (await res.json()).stargazers_count;
      if (typeof stars !== 'number') return undefined;
      return stars;
    } catch {
      return undefined; // offline or blocked: keep the count from the build
    }
  })();
  return request;
}

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

/**
 * Shows the star count from when the site was built, then the live count once GitHub answers.
 * Shows nothing until there is a number.
 */
export function StarCount({ repo, initial }: { repo: string; initial?: number }) {
  const [stars, setStars] = useState(initial);
  useEffect(() => {
    let live = true;
    latestStars(repo).then((n) => {
      if (live && n !== undefined) setStars(n);
    });
    return () => {
      live = false;
    };
  }, [repo]);
  if (stars === undefined) return null;
  return (
    <span className="ml-auto inline-flex items-center gap-1 rounded-md border bg-fd-card px-1.5 py-0.5 text-xs font-medium text-fd-foreground">
      <svg viewBox="0 0 24 24" fill="currentColor" className="size-3 text-amber-500" aria-hidden="true">
        <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
      </svg>
      <span aria-hidden="true">{compact.format(stars)}</span>
      <span className="sr-only">, {stars} {stars === 1 ? 'star' : 'stars'}</span>
    </span>
  );
}
