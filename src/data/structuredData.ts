import { beginnerGuide, beginnerGuideSections } from './beginnerGuide';
import { getPageMeta } from './pages';
import { getEventById } from './events';
import { getProfileByUsername, getVerifiedSkills, githubProfileUrl } from './gallipoliIds';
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
  logo: `${siteOrigin}/assets/gallipoli-mark-dark.png`,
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
    datePublished: page.publishedAt,
    author: { '@type': 'Person', name: page.author },
    publisher: { '@id': organizationId },
    mainEntityOfPage: { '@id': pageId },
  } : undefined;
  const eventEntity = event ? {
    '@type': 'EducationEvent',
    '@id': `${canonical}#event`,
    name: event.title,
    description: page.description,
    url: canonical,
    startDate: `${event.date.toISOString().slice(0, 10)}T${event.time}:00+03:00`,
    inLanguage: page.language,
    organizer: { '@id': organizationId },
    performer: {
      '@type': 'Person',
      name: event.speaker?.name ?? event.instructor,
      ...(event.speaker?.linkedin ? { sameAs: event.speaker.linkedin } : {}),
    },
    ...(event.location === 'online' ? {
      eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode',
      ...(event.meetingLink ? { location: { '@type': 'VirtualLocation', url: event.meetingLink } } : {}),
    } : {}),
    ...(video ? { subjectOf: { '@id': video['@id'] } } : {}),
  } : undefined;
  const profile = page.kind === 'profile' ? getProfileByUsername(path.slice('/id/'.length)) : undefined;
  const person = profile ? {
    '@type': 'Person',
    '@id': `${canonical}#person`,
    name: profile.displayName,
    identifier: profile.gid,
    jobTitle: profile.role,
    image: new URL(profile.image, siteOrigin).href,
    url: canonical,
    memberOf: { '@id': organizationId },
    knowsAbout: getVerifiedSkills(profile),
    sameAs: [...(profile.github ? [githubProfileUrl(profile.github)] : []), ...Object.values(profile.links).filter(Boolean)],
  } : undefined;
  const isBeginnerGuide = path === pageKey(beginnerGuide.path);
  const guideList = isBeginnerGuide ? {
    '@type': 'ItemList',
    '@id': `${canonical}#learning-resources`,
    name: beginnerGuide.title,
    itemListElement: beginnerGuideSections.flatMap(({ resources }) => resources).map(({ path, title }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: title,
      url: new URL(path, siteOrigin).href,
    })),
  } : undefined;
  const mainEntity = article ?? eventEntity ?? person ?? guideList ?? (path === '/' || path === '/about' || path === '/tr' ? organization : undefined);
  const webPage = {
    '@type': person ? 'ProfilePage'
      : path === '/blog' || path === '/events' || isBeginnerGuide ? 'CollectionPage'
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
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      organization,
      website,
      webPage,
      ...(article ? [article] : []),
      ...(eventEntity ? [eventEntity] : []),
      ...(person ? [person] : []),
      ...(video ? [video] : []),
      ...(guideList ? [guideList] : []),
    ],
  };
}

export function serializeStructuredData(structuredData: NonNullable<ReturnType<typeof getStructuredData>>) {
  return JSON.stringify(structuredData).replace(/</g, '\\u003c');
}
