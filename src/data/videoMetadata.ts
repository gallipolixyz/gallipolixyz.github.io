import type { Event } from '../types/event';
import { youtubeEmbedUrl, youtubeVideoId } from '../utils/youtube';

interface VideoMetadata {
  uploadDate: string;
  thumbnailUrl: string;
  seconds: number;
}

// Publication metadata verified against the corresponding public YouTube watch pages.
export const videoMetadata: Readonly<Record<string, VideoMetadata>> = {
  '-RXKw-lus08': { uploadDate: '2025-07-17T01:41:23-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/-RXKw-lus08/hqdefault.jpg', seconds: 1792 },
  '5vCNOQVjpfU': { uploadDate: '2026-03-08T23:55:13-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/5vCNOQVjpfU/maxresdefault.jpg', seconds: 3260 },
  '7gK30jYU6Mk': { uploadDate: '2025-09-09T21:38:26-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/7gK30jYU6Mk/maxresdefault.jpg', seconds: 3995 },
  '8WsSgUKh5c8': { uploadDate: '2026-12-05T22:27:21-08:00', thumbnailUrl: 'https://i.ytimg.com/vi/8WsSgUKh5c8/maxresdefault.jpg', seconds: 5203 },
  '8uJBP8BhdU0': { uploadDate: '2025-09-09T06:08:50-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/8uJBP8BhdU0/maxresdefault.jpg', seconds: 4551 },
  '9vuoDtLfZc4': { uploadDate: '2025-09-09T06:08:57-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/9vuoDtLfZc4/maxresdefault.jpg', seconds: 7654 },
  'Ar0Uo6Zja7M': { uploadDate: '2025-09-21T23:52:09-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/Ar0Uo6Zja7M/maxresdefault.jpg', seconds: 2930 },
  'K1Fyjw1P2J4': { uploadDate: '2025-09-14T00:18:46-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/K1Fyjw1P2J4/maxresdefault.jpg', seconds: 3415 },
  'KKj7pZt6ydc': { uploadDate: '2025-09-07T01:45:38-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/KKj7pZt6ydc/maxresdefault.jpg', seconds: 5790 },
  'PEfhFCzRM2w': { uploadDate: '2026-02-14T22:22:56-08:00', thumbnailUrl: 'https://i.ytimg.com/vi/PEfhFCzRM2w/maxresdefault.jpg', seconds: 1300 },
  'bI5ZXXnpEbY': { uploadDate: '2025-10-08T00:09:50-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/bI5ZXXnpEbY/maxresdefault.jpg', seconds: 3145 },
  'c8JO2iLiXpw': { uploadDate: '2025-10-19T00:33:32-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/c8JO2iLiXpw/maxresdefault.jpg', seconds: 5089 },
  'eXItJWBqNaw': { uploadDate: '2025-07-13T13:39:26-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/eXItJWBqNaw/maxresdefault.jpg', seconds: 3337 },
  'eb1v8ZooRmQ': { uploadDate: '2025-09-09T21:38:46-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/eb1v8ZooRmQ/maxresdefault.jpg', seconds: 7728 },
  'n2U-dKL0AG8': { uploadDate: '2026-01-17T23:19:34-08:00', thumbnailUrl: 'https://i.ytimg.com/vi/n2U-dKL0AG8/maxresdefault.jpg', seconds: 4350 },
  'o9GL_iZInVU': { uploadDate: '2026-01-10T00:19:17-08:00', thumbnailUrl: 'https://i.ytimg.com/vi/o9GL_iZInVU/maxresdefault.jpg', seconds: 3280 },
  'q02RHmr8HUo': { uploadDate: '2025-10-05T00:17:08-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/q02RHmr8HUo/maxresdefault.jpg', seconds: 4291 },
  'qoGKLsIEIbk': { uploadDate: '2025-09-29T00:04:28-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/qoGKLsIEIbk/maxresdefault.jpg', seconds: 3628 },
  'rHP9SNMC48g': { uploadDate: '2026-04-04T01:29:11-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/rHP9SNMC48g/maxresdefault.jpg', seconds: 5290 },
  'tTDSjzqVAco': { uploadDate: '2025-10-27T00:11:45-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/tTDSjzqVAco/maxresdefault.jpg', seconds: 3412 },
  'zGLbBXJrRSw': { uploadDate: '2025-06-10T12:25:15-07:00', thumbnailUrl: 'https://i.ytimg.com/vi/zGLbBXJrRSw/maxresdefault.jpg', seconds: 2666 },
  'zziHu-AFOPM': { uploadDate: '2025-12-20T23:26:24-08:00', thumbnailUrl: 'https://i.ytimg.com/vi/zziHu-AFOPM/maxresdefault.jpg', seconds: 4768 },
};

export function getRecording(event: Event | undefined) {
  const id = event?.isPast ? youtubeVideoId(event.youtubeUrl) : null;
  const metadata = id ? videoMetadata[id] : undefined;
  if (!id || !metadata) return undefined;
  return { ...metadata, id, embedUrl: youtubeEmbedUrl(id) };
}
