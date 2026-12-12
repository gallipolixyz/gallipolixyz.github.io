import { cyberWatchPaths } from './cyberWatch';
import { blogPaths } from './blogCopy';
import { aboutPaths } from './community';
import { hallOfFamePaths, pageKey } from './routes';

export type SiteLanguage = 'en' | 'tr';

export const sitePaths = {
  programs: { en: '/programs/', tr: '/tr/programs/' },
  events: { en: '/events/', tr: '/tr/events/' },
  team: { en: '/teams/', tr: '/tr/teams/' },
  contact: { en: '/contact/', tr: '/tr/contact/' },
} as const;

export const languagePairs = [
  { en: '/', tr: '/tr/' },
  cyberWatchPaths,
  { en: '/community/', tr: '/topluluk/' },
  blogPaths,
  aboutPaths,
  hallOfFamePaths,
  ...Object.values(sitePaths),
];

export function pairedPage(pathname: string) {
  return languagePairs.find(({ en, tr }) => [pageKey(en), pageKey(tr)].includes(pageKey(pathname)));
}
