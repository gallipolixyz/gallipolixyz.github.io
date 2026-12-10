import { getAllEvents } from '../src/data/events';
import { getPageMeta } from '../src/data/pages';
import { eventPath, siteOrigin } from '../src/data/routes';
import { getRecording } from '../src/data/videoMetadata';
import { escapeHtml } from './html';

export function renderSitemap(paths: string[]) {
  const entries = paths.flatMap((path) => {
    const page = getPageMeta(path);
    return page.indexable && page.canonical
      ? [`  <url><loc>${escapeHtml(page.canonical)}</loc></url>`]
      : [];
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

export function renderVideoSitemap() {
  const entries = getAllEvents().flatMap((event) => {
    const recording = getRecording(event);
    if (!recording) return [];
    const path = eventPath(event.id);
    const page = getPageMeta(path);
    const details = {
      thumbnail_loc: recording.thumbnailUrl,
      title: page.headline,
      description: page.description,
      player_loc: recording.embedUrl,
      publication_date: recording.uploadDate,
      duration: String(recording.seconds),
    };
    return [`  <url>
    <loc>${new URL(path, siteOrigin).href}</loc>
    <video:video>
${Object.entries(details).map(([field, value]) => `      <video:${field}>${escapeHtml(value)}</video:${field}>`).join('\n')}
    </video:video>
  </url>`];
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries.join('\n')}\n</urlset>\n`;
}
