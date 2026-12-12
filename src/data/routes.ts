export const siteOrigin = 'https://gallipoli.xyz';
export const blogFeedPath = '/feed.xml';
export const hallOfFamePaths = { en: '/hall-of-fame/', tr: '/tr/hall-of-fame/' } as const;

export const routeAliases = {
  '/career': '/programs/#career',
  '/timeline': '/about/#timeline',
  '/social': '/contact/#social',
} as const;

export function pageKey(pathname: string) {
  return pathname.replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
}

export function pagePath(pathname: string) {
  const path = pageKey(pathname);
  return path === '/' ? path : `${path}/`;
}

export function articlePath(slug: string) {
  return `/blog/${slug}/`;
}

export function eventPath(id: string) {
  return `/events/${id}/`;
}

export function profilePath(username: string) {
  return `/id/${username}/`;
}
