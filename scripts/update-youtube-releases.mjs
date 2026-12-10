import { readFile, writeFile } from 'node:fs/promises';

const viewsPath = new URL('../src/data/youtube-views.json', import.meta.url);
const releasesPath = new URL('../src/data/youtube-releases.json', import.meta.url);
const { channelId } = JSON.parse(await readFile(viewsPath, 'utf8'));
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function xmlText(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (match, entity) => {
    if (!entity.startsWith('#')) return entities[entity] ?? match;
    const point = entity.startsWith('#x') ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    return point <= 0x10ffff ? String.fromCodePoint(point) : match;
  }).trim();
}

function validVideos(videos) {
  return Array.isArray(videos) && videos.length > 0 && videos.every((video) =>
    /^[\w-]{11}$/.test(video?.id ?? '') && typeof video.title === 'string' &&
    video.title.trim() && typeof video.publishedAt === 'string' &&
    Number.isFinite(Date.parse(video.publishedAt)));
}

async function refreshVideos() {
  const url = new URL('https://www.youtube.com/feeds/videos.xml');
  url.searchParams.set('channel_id', channelId);
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`YouTube returned HTTP ${response.status}`);

  const feed = await response.text();
  const videos = Array.from(feed.matchAll(/<entry>([\s\S]*?)<\/entry>/g), ([, entry]) => {
    if (entry.match(/<yt:channelId>([^<]+)<\/yt:channelId>/)?.[1] !== channelId) return null;
    return {
      id: entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/)?.[1],
      title: xmlText(entry.match(/<title>([^<]+)<\/title>/)?.[1] ?? ''),
      publishedAt: entry.match(/<published>([^<]+)<\/published>/)?.[1],
    };
  }).filter(Boolean);

  if (!validVideos(videos)) throw new Error('YouTube returned no usable uploads');
  return Array.from(new Map(videos.map((video) => [video.id, video])).values())
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)).slice(0, 6);
}

let videos;
try {
  videos = await refreshVideos();
  console.log(`Read ${videos.length} recent uploads from YouTube.`);
} catch (error) {
  console.warn(`${error.message}; retaining the last available video list.`);
  const snapshots = [process.argv[2], releasesPath].filter(Boolean);
  for (const snapshot of snapshots) {
    try {
      const previous = JSON.parse(await readFile(snapshot, 'utf8'));
      if (validVideos(previous)) {
        videos = previous;
        break;
      }
    } catch {
      // The first deployment has no previously published list.
    }
  }
}

if (!videos) throw new Error('No valid YouTube upload list is available');
await writeFile(releasesPath, `${JSON.stringify(videos, null, 2)}\n`);
