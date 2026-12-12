import { cyberWatchCopy } from './cyberWatchCopy';
import { cyberWatchPaths } from './cyberWatch';
import { languagePairs, sitePaths } from './siteLanguage';
import { pageCopy } from './siteCopy';
import { blogCopy, blogPaths } from './blogCopy';
import { turkishGuide } from './turkishGuide';
import { beginnerGuide } from './beginnerGuide';
import { aboutPaths, communityDescription, communityName } from './community';
import { blogs } from './blogs';
import { getAllEvents } from './events';
import { getRecording } from './videoMetadata';
import { gallipoliProfiles, getVerifiedEvidence, profileDescription } from './gallipoliIds';
import { articlePath, eventPath, hallOfFamePaths, pageKey, pagePath, profilePath, routeAliases, siteOrigin } from './routes';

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
  kind?: 'article' | 'event' | 'profile';
}

export const pages: Record<string, PageMeta> = {
  [pageKey(cyberWatchPaths.en)]: { title: cyberWatchCopy.en.title, description: cyberWatchCopy.en.description, language: 'en' },
  [pageKey(cyberWatchPaths.tr)]: { title: cyberWatchCopy.tr.title, description: cyberWatchCopy.tr.description, language: 'tr' },
  '/': { title: 'Gallipoli | Volunteer Cybersecurity Community', description: communityDescription.en },
  [pageKey(aboutPaths.tr)]: { title: 'Gelibolu hakkında', description: 'Gelibolu’da siber güvenliği nasıl beraber öğrendiğimizi ve nasıl bir topluluk olmak istediğimizi anlatıyoruz.', language: 'tr' },
  '/about': { title: 'About Gallipoli', description: 'Meet our volunteer cybersecurity community and discover its mission and history.' },
  '/tr': { title: 'Gelibolu Siber Güvenlik Topluluğu', description: communityDescription.tr, language: 'tr' },
  [pageKey(beginnerGuide.path)]: { title: beginnerGuide.title, description: beginnerGuide.description },
  [pageKey(turkishGuide.path)]: { title: turkishGuide.title, description: turkishGuide.description, language: 'tr' },
  '/community': { title: 'There’s a place for you at Gallipoli', description: 'Join the Telegram group, read the community guidelines and explore ways to contribute.' },
  '/topluluk': { title: 'Gelibolu’da sana da yer var', description: 'Gelibolu’yu neden kurduğumuzu, gündemi nasıl birlikte takip ettiğimizi ve sohbete nasıl katılabileceğini öğren.', language: 'tr' },
  [pageKey(sitePaths.programs.en)]: { title: pageCopy.en.programs.title, description: pageCopy.en.programs.intro },
  [pageKey(sitePaths.programs.tr)]: { title: pageCopy.tr.programs.title, description: pageCopy.tr.programs.intro, language: 'tr' },
  [pageKey(sitePaths.events.en)]: { title: pageCopy.en.events.title, description: pageCopy.en.events.intro },
  [pageKey(sitePaths.events.tr)]: { title: pageCopy.tr.events.title, description: pageCopy.tr.events.intro, language: 'tr' },
  [pageKey(blogPaths.en)]: { title: 'Cybersecurity Blog', description: blogCopy.en.intro },
  [pageKey(blogPaths.tr)]: { title: 'Siber Güvenlik Makaleleri', description: blogCopy.tr.intro, language: 'tr' },
  [pageKey(sitePaths.team.en)]: { title: pageCopy.en.team.title, description: pageCopy.en.team.intro },
  [pageKey(sitePaths.team.tr)]: { title: pageCopy.tr.team.title, description: pageCopy.tr.team.intro, language: 'tr' },
  [pageKey(sitePaths.contact.en)]: { title: pageCopy.en.contact.title, description: pageCopy.en.contact.intro },
  [pageKey(sitePaths.contact.tr)]: { title: pageCopy.tr.contact.title, description: pageCopy.tr.contact.intro, language: 'tr' },
  [pageKey(hallOfFamePaths.en)]: { title: 'Hall of Fame', description: 'Everyone who has contributed to Gallipoli with articles, live sessions, code, mentoring and volunteer work, in order of their first contribution.' },
  [pageKey(hallOfFamePaths.tr)]: { title: 'Onur Listesi', description: 'Gelibolu’ya makale, yayın, kod, mentorluk ve gönüllü emeğiyle katkı veren herkes, ilk katkı tarihine göre.', language: 'tr' },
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

// A profile is indexed once it has verified evidence; until then it stays reachable but out of search.
for (const profile of gallipoliProfiles) {
  pages[pageKey(profilePath(profile.username))] = {
    title: `${profile.displayName} · Gallipoli ID`,
    description: profileDescription(profile),
    image: profile.image,
    shareImage: defaultShareImage,
    kind: 'profile',
    noindex: getVerifiedEvidence(profile).length === 0,
  };
}

export function languageAlternates(pathname: string) {
  const path = pageKey(pathname);
  const pair = languagePairs.find(({ en, tr }) => [pageKey(en), pageKey(tr)].includes(path));
  return pair ? [
    { language: 'en', href: new URL(pair.en, siteOrigin).href },
    { language: 'tr', href: new URL(pair.tr, siteOrigin).href },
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
    title: path === '/' || path === '/tr' ? headline : `${headline} | ${path === pageKey(turkishGuide.path) || languagePairs.some(({ tr }) => pageKey(tr) === path) ? 'Gelibolu' : communityName}`,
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
    { attribute: 'property', key: 'og:type', value: page.kind === 'article' ? 'article' : page.kind === 'profile' ? 'profile' : 'website' },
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
    kind === 'article' ? { title: 'Blog', path: '/blog/' } : kind === 'profile' ? { title: 'Team', path: '/teams/' } : { title: 'Events', path: '/events/' },
    { title: headline, path: new URL(canonical).pathname },
  ];
}
