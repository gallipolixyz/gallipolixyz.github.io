import { detailBreadcrumbs, getPageMeta } from './pages';
import { getEventById } from './events';
import { pageKey, siteOrigin } from './routes';
import { getRecording } from './videoMetadata';
import { communityDescription, communityName, communityTagline } from './community';
import { contactEmail } from './career';
import { communityChannels } from './communityChannels';

const organizationId = `${siteOrigin}/#organization`;
const websiteId = `${siteOrigin}/#website`;
const rootUrl = `${siteOrigin}/`;

const organization = {
  '@type': 'Organization',
  '@id': organizationId,
  name: communityName,
  alternateName: ['Gallipolixyz', 'gallipoli.xyz'],
  description: [
    { '@value': communityDescription.en, '@language': 'en' },
    { '@value': communityDescription.tr, '@language': 'tr' },
  ],
  slogan: communityTagline,
  email: contactEmail,
  url: rootUrl,
  logo: `${siteOrigin}/assets/GallipoliLogo.png`,
  sameAs: communityChannels.map(({ url }) => url),
};

const website = {
  '@type': 'WebSite',
  '@id': websiteId,
  name: communityName,
  alternateName: ['Gallipolixyz', 'gallipoli.xyz'],
  url: rootUrl,
  publisher: { '@id': organizationId },
  inLanguage: ['en', 'tr'],
};

function duration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  return `PT${hours ? `${hours}H` : ''}${minutes ? `${minutes}M` : ''}${seconds % 60}S`;
}

export function getStructuredData(pathname: string) {
  const path = pageKey(pathname);
  const page = getPageMeta(path);
  if (!page.indexable || !page.canonical) return undefined;

  const canonical = page.canonical;
  const pageId = `${canonical}#webpage`;
  const breadcrumbs = detailBreadcrumbs(path);
  const event = page.kind === 'event' ? getEventById(path.slice('/events/'.length)) : undefined;
  const recording = getRecording(event);
  const video = recording ? {
    '@type': 'VideoObject',
    '@id': `${canonical}#recording`,
    name: page.headline,
    description: page.description,
    thumbnailUrl: recording.thumbnailUrl,
    uploadDate: recording.uploadDate,
    duration: duration(recording.seconds),
    embedUrl: recording.embedUrl,
    url: `https://www.youtube.com/watch?v=${recording.id}`,
  } : undefined;
  const article = page.kind === 'article' && page.author ? {
    '@type': 'BlogPosting',
    '@id': `${canonical}#article`,
    url: canonical,
    headline: page.headline,
    description: page.description,
    inLanguage: page.language,
    image: page.image,
    keywords: page.tags,
    author: { '@type': 'Person', name: page.author },
    publisher: { '@id': organizationId },
    mainEntityOfPage: { '@id': pageId },
  } : undefined;
  const mainEntity = article ?? video ??
    (path === '/' || path === '/about' || path === '/tr' ? organization : undefined);
  const webPage = {
    '@type': path === '/blog' || path === '/events' ? 'CollectionPage'
      : path === '/about' || path === '/tr' ? 'AboutPage'
      : path === '/contact' ? 'ContactPage'
      : 'WebPage',
    '@id': pageId,
    name: page.headline,
    description: page.description,
    url: canonical,
    inLanguage: page.language,
    isPartOf: { '@id': websiteId },
    ...(mainEntity ? { mainEntity: { '@id': mainEntity['@id'] } } : {}),
    ...(breadcrumbs.length ? { breadcrumb: { '@id': `${canonical}#breadcrumb` } } : {}),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      webPage,
      ...(breadcrumbs.length ? [{
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: breadcrumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.title,
          item: new URL(crumb.path, siteOrigin).href,
        })),
      }] : []),
      ...(article ? [article] : []),
      ...(video ? [video] : []),
    ],
  };
}

export function serializeStructuredData(structuredData: NonNullable<ReturnType<typeof getStructuredData>>) {
  return JSON.stringify(structuredData).replace(/</g, '\\u003c');
}
