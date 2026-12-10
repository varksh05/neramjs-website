import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'neramjs';
/** Empty when the site is served from a domain root (neramjs.dev); set it to host under a sub-path. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
/** Where the site lives, for canonical links, share images and llms.txt. Set NEXT_PUBLIC_SITE_URL to override. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://neramjs.dev';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';
/**
 * Added to share-image URLs as ?v=…. LinkedIn and others cache images by URL, so bump it when the images'
 * design changes, or they keep showing the old ones.
 */
export const ogImageVersion = '3';

/** The library's repository. */
export const gitConfig = {
  user: 'varksh05',
  repo: 'neramjs',
  branch: 'main',
};

export const repoUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
export const npmUrl = 'https://www.npmjs.com/package/neramjs';
export const sponsorUrl = `https://github.com/sponsors/${gitConfig.user}`;

/** The author, as shown on the home page. Public GitHub profile details only. */
export const author = {
  name: 'Valliyappan',
  github: 'varksh05',
  githubUrl: 'https://github.com/varksh05',
  avatarUrl: 'https://avatars.githubusercontent.com/u/38680847?v=4',
  website: 'https://varksh05.github.io',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
