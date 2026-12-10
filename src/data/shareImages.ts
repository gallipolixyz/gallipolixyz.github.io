export const shareImageWidth = 1200;
export const shareImageHeight = 630;
export const defaultShareImage = '/assets/gallipoli-share-v2.jpg';

export function articleShareImage(slug: string, cover: string) {
  return cover.startsWith('/') && !cover.startsWith('//')
    ? `/assets/social/v2/articles/${slug}.jpg`
    : undefined;
}

export function articleThumbnail(slug: string, cover: string, width: 320 | 640) {
  return articleShareImage(slug, cover) ? `/assets/thumbnails/${slug}-${width}.webp` : undefined;
}
