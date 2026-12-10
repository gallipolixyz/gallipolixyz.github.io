import { blogCopy, blogPaths } from './blogCopy';
import { turkishGuide } from './turkishGuide';
import { beginnerGuide } from './beginnerGuide';
import { communityDescription, communityName } from './community';
import { blogs } from './blogs';
import { getAllEvents } from './events';
import { getRecording } from './videoMetadata';
import { articlePath, eventPath, pageKey, pagePath, routeAliases, siteOrigin } from './routes';

import { articleShareImage, defaultShareImage, shareImageHeight, shareImageWidth } from './shareImages';

const homeShare = {
  title: 'Gallipoli | Volunteer Cybersecurity Community',
  description: 'Read original articles in Turkish and English, watch expert talks, and learn with cybersecurity volunteers.',
};

function compactShareText(text: string, maxLength: number) {
  const compact = text.replace(/\s+/g, ' ').trim();
  const characters = Array.from(compact);
  if (characters.length <= maxLength) return compact;
  const prefix = characters.slice(0, maxLength - 1).join('');
  const wordBoundary = prefix.lastIndexOf(' ');
  return `${wordBoundary > maxLength / 2 ? prefix.slice(0, wordBoundary) : prefix}…`;
}

interface PageMeta {
  title: string;
  description: string;
  image?: string;
  shareImage?: string;
  language?: 'en' | 'tr';
  author?: string;
  tags?: string[];
  publishedAt?: string;
  redirectTo?: string;
  noindex?: boolean;
  kind?: 'article' | 'event';
}

export const pages: Record<string, PageMeta> = {
  '/': { title: 'Gallipoli | Volunteer Cybersecurity Community', description: communityDescription.en },
  '/about': { title: 'About Gallipoli', description: 'Meet our volunteer cybersecurity community and discover its mission and history.' },
  '/tr': { title: 'Gelibolu Siber Güvenlik Topluluğu', description: communityDescription.tr, language: 'tr' },
  [pageKey(beginnerGuide.path)]: { title: beginnerGuide.title, description: beginnerGuide.description },
  [pageKey(turkishGuide.path)]: { title: turkishGuide.title, description: turkishGuide.description, language: 'tr' },
  '/community': { title: 'Join the Gallipoli community', description: 'Join the Telegram group, read the community guidelines and explore ways to contribute.' },
  '/topluluk': { title: 'Gelibolu’ya gel', description: 'Gelibolu’yu neden kurduğumuzu, gündemi nasıl birlikte takip ettiğimizi ve sohbete nasıl katılabileceğini öğren.', language: 'tr' },
  '/programs': { title: 'Cybersecurity Learning and Career Programs', description: 'Explore Gallipoli learning tracks and the Career Matching Program.' },
  '/events': { title: 'Cybersecurity Events and Webinars', description: 'Find upcoming Gallipoli webinars and recordings of past events.' },
  [pageKey(blogPaths.en)]: { title: 'Cybersecurity Blog', description: blogCopy.en.intro },
  [pageKey(blogPaths.tr)]: { title: 'Siber Güvenlik Makaleleri', description: blogCopy.tr.intro, language: 'tr' },
  '/teams': { title: 'Team and Mentors', description: 'Meet the volunteers and mentors behind Gallipoli.' },
  '/contact': { title: 'Contact Gallipoli', description: 'Reach the Gallipoli team, apply to the career program or propose a guest session.' },
  '/coming-soon': { title: 'Coming Soon', description: 'Find out what Gallipoli is working on.', noindex: true },
  '/career': { title: 'Career Matching Program', description: 'Find out how to apply to the Gallipoli Career Matching Program.', redirectTo: routeAliases['/career'] },
  '/timeline': { title: 'Gallipoli Timeline', description: 'Discover the history of the Gallipoli community.', redirectTo: routeAliases['/timeline'] },
  '/social': { title: 'Gallipoli on Social Media', description: 'Follow Gallipoli across social platforms.', redirectTo: routeAliases['/social'] },
};

for (const blog of blogs) {
  pages[pageKey(articlePath(blog.slug))] = {
    title: blog.title,
    description: blog.excerpt,
    image: blog.image,
    shareImage: articleShareImage(blog.slug, blog.image),
    language: blog.language ?? 'tr',
    author: blog.author,
    tags: blog.tags,
    publishedAt: blog.publishedAt,
    kind: 'article',
  };
}

for (const event of getAllEvents()) {
  const cover = getRecording(event)?.thumbnailUrl ?? event.image;
  pages[pageKey(eventPath(event.id))] = {
    title: event.title,
    description: event.description.split('\n')[0],
    image: cover ?? event.speaker?.image,
    shareImage: cover ?? defaultShareImage,
    language: event.language,
    tags: event.tags,
    kind: 'event',
  };
}

export function languageAlternates(pathname: string) {
  const path = pageKey(pathname);
  const pairs = [['/', '/tr/'], ['/community/', '/topluluk/'], [blogPaths.en, blogPaths.tr]] as const;
  const pair = pairs.find((paths) => paths.some((entry) => pageKey(entry) === path));
  return pair ? [
    { language: 'en', href: new URL(pair[0], siteOrigin).href },
    { language: 'tr', href: new URL(pair[1], siteOrigin).href },
  ] : [];
}

export function getPageMeta(pathname: string) {
  const path = pageKey(pathname);
  const page = Object.prototype.hasOwnProperty.call(pages, path) ? pages[path] : undefined;
  const headline = page?.title ?? 'Page not found';
  const language = page?.language ?? 'en';
  const description = page?.description ?? 'This page could not be found. Explore the Gallipoli blog and events.';
  const canonical = page ? new URL(page.redirectTo?.split('#')[0] ?? pagePath(path), siteOrigin).href : undefined;
  const shareImage = page?.shareImage ?? page?.image ?? defaultShareImage;
  const standardizedImage = shareImage === defaultShareImage || shareImage.startsWith('/assets/social/v2/articles/');
  return {
    headline,
    title: path === '/' || path === '/tr' ? headline : `${headline} | ${path === '/topluluk' || path === pageKey(blogPaths.tr) || path === pageKey(turkishGuide.path) ? 'Gelibolu' : communityName}`,
    description,
    language,
    locale: language === 'tr' ? 'tr_TR' : 'en_US',
    image: new URL(page?.image || defaultShareImage, siteOrigin).href,
    share: {
      title: compactShareText(path === '/' ? homeShare.title : headline, 100),
      description: compactShareText(path === '/' ? homeShare.description : description, 145),
      image: new URL(shareImage, siteOrigin).href,
      imageAlt: shareImage === defaultShareImage ? 'Gallipoli monogram on a charcoal background' : headline,
      imageType: standardizedImage ? 'image/jpeg' : undefined,
      imageWidth: standardizedImage ? String(shareImageWidth) : undefined,
      imageHeight: standardizedImage ? String(shareImageHeight) : undefined,
    },
    canonical,
    kind: page?.kind,
    author: page?.author,
    tags: page?.tags,
    publishedAt: page?.publishedAt,
    redirectTo: page?.redirectTo,
    robots: !page || page.noindex ? 'noindex' : page.redirectTo ? undefined : 'max-image-preview:large',
    indexable: !!page && !page.noindex && !page.redirectTo,
  };
}

export function getMetadataTags(page: ReturnType<typeof getPageMeta>) {
  return [
    { attribute: 'name', key: 'description', value: page.description },
    { attribute: 'name', key: 'robots', value: page.robots },
    { attribute: 'name', key: 'author', value: page.author },
    { attribute: 'property', key: 'og:site_name', value: communityName },
    { attribute: 'property', key: 'og:locale', value: page.locale },
    { attribute: 'property', key: 'og:title', value: page.share.title },
    { attribute: 'property', key: 'og:description', value: page.share.description },
    { attribute: 'property', key: 'og:image', value: page.share.image },
    { attribute: 'property', key: 'og:image:type', value: page.share.imageType },
    { attribute: 'property', key: 'og:image:width', value: page.share.imageWidth },
    { attribute: 'property', key: 'og:image:height', value: page.share.imageHeight },
    { attribute: 'property', key: 'og:image:alt', value: page.share.imageAlt },
    { attribute: 'property', key: 'og:type', value: page.kind === 'article' ? 'article' : 'website' },
    { attribute: 'property', key: 'og:url', value: page.canonical },
    { attribute: 'property', key: 'article:published_time', value: page.publishedAt },
    { attribute: 'name', key: 'twitter:card', value: 'summary_large_image' },
    { attribute: 'name', key: 'twitter:site', value: '@Gallipolixyz' },
    { attribute: 'name', key: 'twitter:title', value: page.share.title },
    { attribute: 'name', key: 'twitter:description', value: page.share.description },
    { attribute: 'name', key: 'twitter:image', value: page.share.image },
    { attribute: 'name', key: 'twitter:image:alt', value: page.share.imageAlt },
  ] as const;
}

export function detailBreadcrumbs(pathname: string) {
  const { kind, headline, canonical } = getPageMeta(pathname);
  if (!kind || !canonical) return [];
  return [
    { title: 'Home', path: '/' },
    kind === 'article' ? { title: 'Blog', path: '/blog/' } : { title: 'Events', path: '/events/' },
    { title: headline, path: new URL(canonical).pathname },
  ];
}
