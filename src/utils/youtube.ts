export function youtubeVideoId(url?: string) {
  if (!url) return null;
  try {
    const video = new URL(url);
    if (video.protocol !== 'https:' && video.protocol !== 'http:') return null;
    const [format, pathId] = video.pathname.split('/').filter(Boolean);
    let id: string | null = null;
    if (video.hostname === 'youtu.be') {
      id = format;
    } else if (['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'].includes(video.hostname)) {
      if (format === 'watch') id = video.searchParams.get('v');
      if (['embed', 'live', 'shorts', 'v'].includes(format)) id = pathId;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function youtubeEmbedUrl(id: string) {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}
