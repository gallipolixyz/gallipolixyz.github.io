import { readFile, writeFile } from 'node:fs/promises';

const snapshotPath = new URL('../src/data/youtube-views.json', import.meta.url);
const seed = JSON.parse(await readFile(snapshotPath, 'utf8'));
const { channelId } = seed;

function isValid(snapshot) {
  return snapshot?.channelId === channelId &&
    Number.isSafeInteger(snapshot.views) && snapshot.views >= 0 &&
    typeof snapshot.updatedAt === 'string' && Number.isFinite(Date.parse(snapshot.updatedAt));
}

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

async function apiViews(key) {
  const url = new URL('https://www.googleapis.com/youtube/v3/channels');
  url.search = new URLSearchParams({ part: 'statistics', id: channelId, key });
  const result = await (await request(url)).json();
  return Number(result.items?.find((item) => item.id === channelId)?.statistics?.viewCount);
}

function aboutModel(value) {
  if (!value || typeof value !== 'object') return undefined;
  if (value.aboutChannelViewModel?.channelId === channelId) return value.aboutChannelViewModel;
  for (const child of Object.values(value)) {
    const model = aboutModel(child);
    if (model) return model;
  }
}

async function publicViews() {
  const html = await (await request(`https://www.youtube.com/channel/${channelId}/about?hl=en`)).text();
  const data = html.match(/\bytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/)?.[1];
  if (!data) throw new Error('Public channel metadata unavailable');
  const page = JSON.parse(data);
  if (page.metadata?.channelMetadataRenderer?.externalId !== channelId) {
    throw new Error('Unexpected YouTube channel');
  }
  const text = aboutModel(page)?.viewCountText;
  const value = typeof text === 'string' ? text : text?.content ?? text?.simpleText;
  const match = value?.match(/^(\d{1,3}(?:,\d{3})+|\d+) views?$/);
  if (!match) throw new Error('Public view count unavailable');
  return Number(match[1].replaceAll(',', ''));
}

let snapshot = seed;
if (process.argv[2]) {
  try {
    const previous = JSON.parse(await readFile(process.argv[2], 'utf8'));
    if (isValid(previous) && Date.parse(previous.updatedAt) >= Date.parse(snapshot.updatedAt)) {
      snapshot = previous;
    }
  } catch {
    // The first deployment has no previously published snapshot.
  }
}

const key = process.env.YOUTUBE_API_KEY;
const sources = key ? [['YouTube Data API', () => apiViews(key)], ['public YouTube channel', publicViews]]
                    : [['public YouTube channel', publicViews]];
for (const [source, getViews] of sources) {
  try {
    const next = { channelId, views: await getViews(), updatedAt: new Date().toISOString() };
    if (!isValid(next)) throw new Error('Invalid view count');
    snapshot = next;
    console.log(`Read ${snapshot.views} total views from the ${source}.`);
    break;
  } catch {
    console.warn(`Could not refresh total views from the ${source}; retaining the last verified count until a source succeeds.`);
  }
}

if (!isValid(snapshot)) throw new Error('No valid YouTube views snapshot is available');
await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);
