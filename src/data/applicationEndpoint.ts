export type ApplicationType = 'career' | 'guest';

export function getApplicationEndpoint(value?: string) {
  if (!value) return undefined;
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/applications') {
    throw new Error('VITE_APPLICATION_ENDPOINT must be an HTTPS URL ending in /applications.');
  }

  return url.href;
}
