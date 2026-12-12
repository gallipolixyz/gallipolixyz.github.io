import { CyberWatchContent } from '../src/pages/CyberWatch';
import { cyberWatchPaths, type CyberWatchData } from '../src/data/cyberWatch';
import { SecurityNews } from '../src/components/SecurityNews';
import { Career } from '../src/components/Career';
import { MemoryRouter } from 'react-router-dom';
import { Contact } from '../src/components/Contact';
import { SocialSection } from '../src/components/SocialSection';
import { sitePaths } from '../src/data/siteLanguage';
import { About } from '../src/components/About';
import { blogCopy, blogPaths } from '../src/data/blogCopy';
import { ArticleNext } from '../src/components/ArticleNext';
import { Hero } from '../src/components/Hero';
import { CommunityPaths, CommunityImpact } from '../src/components/CommunityPaths';
import { CommunityFooter } from '../src/components/CommunityFooter';
import { CommunityContent } from '../src/pages/Community';
import { TurkishGuideContent } from '../src/pages/TurkishGuide';
import { turkishGuide } from '../src/data/turkishGuide';
import { LatestContent, RecentCommunityVideos } from '../src/components/LatestContent';
import { BeginnerGuideContent } from '../src/pages/BeginnerGuide';
import { beginnerGuide, beginnerSectionForArticle } from '../src/data/beginnerGuide';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { blogs, formatArticleDate } from '../src/data/blogs';
import { learningTracks } from '../src/data/programs';
import { mentors } from '../src/data/team';
import { gallipoliProfiles, getProfileByUsername, roleLabel } from '../src/data/gallipoliIds';
import { GallipoliIdContent } from '../src/pages/GallipoliId';
import { HallOfFameContent } from '../src/pages/HallOfFame';
import { getAllEvents, getEventById, getPastEvents, getUpcomingEvents } from '../src/data/events';
import { getPageMeta } from '../src/data/pages';
import { articlePath, eventPath, hallOfFamePaths, pageKey, profilePath } from '../src/data/routes';
import { telegramUrl } from '../src/data/communityChannels';
import { articleMarkdownOptions, articleUrlTransform, parseArticleMarkdown } from '../src/utils/articleMarkdown';
import { youtubeEmbedUrl, youtubeVideoId } from '../src/utils/youtube';
import { escapeHtml as e } from './html';

const navItems = [
  ['Home', '/'], ['Cyber Watch', cyberWatchPaths.en], ['About', '/about/'], ['Programs', '/programs/'], ['Events', '/events/'],
  ['Blog', '/blog/'], ['Community', '/community/'], ['Türkçe', '/tr/'], ['Team', '/teams/'], ['Contact', '/contact/'],
];

function link(label: string, href: string) {
  return `<a class="underline" href="${e(href)}">${e(label)}</a>`;
}

function articleList(entries: typeof blogs) {
  return `<ul class="space-y-4">${entries.map((blog) =>
    `<li lang="${blog.language ?? 'tr'}"><h2 class="text-xl font-semibold">${link(blog.title, articlePath(blog.slug))}</h2><p>${e(blog.excerpt)}</p><p>${e(blog.author)}</p></li>`
  ).join('')}</ul>`;
}

function eventDate(event: NonNullable<ReturnType<typeof getEventById>>) {
  const date = event.date.toISOString().slice(0, 10);
  return `<time datetime="${date}T${e(event.time)}:00+03:00">${date} · ${e(event.time)} TRT (UTC+3)</time>`;
}

function eventList(events: ReturnType<typeof getAllEvents>) {
  return `<ol class="space-y-4">${events.map((event) =>
    `<li lang="${event.language ?? 'en'}"><h2 class="text-xl font-semibold">${link(event.title, eventPath(event.id))}</h2><p>${eventDate(event)} · ${e(event.instructor)}</p></li>`
  ).join('')}</ol>`;
}

function section(id: string, title: string, body: string) {
  return `<section class="mt-8" id="${e(id)}"><h2 class="text-2xl font-bold">${e(title)}</h2>${body}</section>`;
}

function shell(body: string, language: 'tr' | 'en' = 'en', landing = false, fixedHeader = false, alternate?: string) {
  const links = language === 'tr'
    ? [['Makaleler', blogPaths.tr], ['Etkinlikler', sitePaths.events.tr], ['Topluluk', '/topluluk/'], ['Siber Olaylar', cyberWatchPaths.tr], ['English', alternate ?? '/']]
    : landing ? [['Blog', '/blog/'], ['Events', '/events/'], ['Community', '/community/'], ['Türkçe', '/tr/']] : alternate ? [...navItems.filter(([label]) => label !== 'Türkçe'), ['Türkçe', alternate]] : navItems;
  const label = language === 'tr' ? 'Ana menü' : 'Main navigation';
  const mainClass = landing || fixedHeader ? 'w-full' : 'mx-auto w-full max-w-5xl px-5 py-10';
  return `<div id="top" class="min-h-screen bg-canvas text-ink"><nav aria-label="${label}" lang="${language}" class="mx-auto flex max-w-6xl flex-wrap gap-4 px-5 py-4${fixedHeader ? ' fixed inset-x-3 top-3 z-50 rounded-xl border border-line bg-canvas/95' : ''}">${links.map(([text, url]) => link(text, url)).join('')}</nav><main id="main-content" class="${mainClass}">${body}</main>${renderToStaticMarkup(createElement(CommunityFooter, { language }))}</div>`;
}

export async function readStaticArticle(path: string, outputDir: string) {
  const slug = path.slice('/blog/'.length);
  const source = await readFile(resolve(outputDir, 'blogs', `${slug}.md`), 'utf8');
  const article = parseArticleMarkdown(source);
  if (!article.content.trim()) throw new Error(`Empty article: ${path}`);
  return { slug, ...article };
}

export function renderStaticContent(path: string, article?: Awaited<ReturnType<typeof readStaticArticle>>, endpoint?: string, cyberWatch?: CyberWatchData) {
  const page = getPageMeta(path);
  const tr = page.language === "tr";
  const title = `<h1 class="mb-4 text-4xl font-bold">${e(page.headline)}</h1>`;
  const description = e(page.description);
  const intro = `${title}<p class="mb-5">${description}</p>`;
  const masthead = `<header class="page-masthead mb-8">${title}<p class="mx-auto max-w-2xl text-muted">${description}</p></header>`;
  if (page.redirectTo) return shell(`${intro}<p>${link('Continue', page.redirectTo)}</p>`);

  if (article) {
    const markup = renderToStaticMarkup(createElement(ReactMarkdown, {
      ...articleMarkdownOptions(article.headingId),
      children: article.content,
      urlTransform: articleUrlTransform(article.slug),
      components: {
        img: ({ src, alt, title }) => createElement('img', { src, alt: alt ?? '', title, loading: 'lazy', decoding: 'async' }),
        table: ({ children }) => createElement('div', { tabIndex: 0, className: 'overflow-x-auto' }, createElement('table', null, children)),
        th: ({ children, style }) => createElement('th', { style }, children || createElement('span', { className: 'sr-only' }, 'Column heading')),
        input: ({ type, checked, disabled }) => createElement('input', { type, checked, disabled, 'aria-label': checked ? 'Completed task' : 'Incomplete task', readOnly: true }),
      },
    }));
    const guideSection = beginnerSectionForArticle(article.slug);
    const guide = guideSection
      ? `<p class="mt-6" lang="en">${link(`Learning roadmap · ${beginnerGuide.title}`, `${beginnerGuide.path}#${guideSection}`)}</p>`
      : '';
    const metadata = blogs.find(({ slug }) => slug === article.slug);
    const next = metadata ? renderToStaticMarkup(createElement(ArticleNext, { article: metadata })) : '';
    const byline = metadata
      ? `<p>${e(metadata.author)}${metadata.publishedAt ? ` · <time datetime="${e(metadata.publishedAt)}">${e(formatArticleDate(metadata.publishedAt, page.language))}</time>` : ''}</p>`
      : '';
    const headingId = article.headingId ? ` id="${e(article.headingId)}"` : '';
    return shell(`<article class="prose prose-invert prose-a:text-brand max-w-none break-words"><header><h1${headingId}>${e(article.sourceTitle ?? page.headline)}</h1>${byline}</header>${markup}</article>${guide}${next}<p class="mt-6">${link(page.language === 'tr' ? '← Makalelere dön' : '← Back to articles', blogPaths[page.language])}</p>`, page.language);
  }

  if (page.kind === 'event') {
    const event = getEventById(path.slice('/events/'.length));
    if (!event) throw new Error(`Missing event: ${path}`);
    const videoId = event.youtubeUrl && event.isPast ? youtubeVideoId(event.youtubeUrl) : null;
    const player = videoId
      ? `<iframe class="aspect-video w-full" src="${e(youtubeEmbedUrl(videoId))}" title="${e(event.title)}" loading="lazy" allowfullscreen></iframe><p>${link('Watch on YouTube', event.youtubeUrl ?? `https://www.youtube.com/watch?v=${videoId}`)}</p>`
      : event.meetingLink ? `<p>${link(event.isPast ? 'Check for the recording' : 'Open the event', event.meetingLink)}</p>` : '';
    const description = event.description.split(/\n\s*\n/).map((paragraph) => `<p>${e(paragraph)}</p>`).join('');
    const agenda = event.agenda?.length ? section('agenda', 'Agenda', `<ul>${event.agenda.map((item) => `<li>${e(item)}</li>`).join('')}</ul>`) : '';
    return shell(`${title}<p>${link('Get event announcements on Telegram', telegramUrl)}</p>${player}<p>${eventDate(event)} · ${e(event.instructor)}</p>${description}${agenda}<p class="mt-6">${link('All events', '/events/')}</p>`);
  }

  if (page.kind === 'profile') {
    const profile = getProfileByUsername(path.slice('/id/'.length));
    if (!profile) throw new Error(`Missing Gallipoli ID: ${path}`);
    return shell(renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [profilePath(profile.username)] },
      createElement(GallipoliIdContent, { profile, language: page.language }))), page.language);
  }

  const guideLink = `<p class="mb-5">${link(tr ? turkishGuide.title : beginnerGuide.title, tr ? turkishGuide.path : beginnerGuide.path)}</p>`;
  switch (path) {
    case pageKey(cyberWatchPaths.en):
    case pageKey(cyberWatchPaths.tr):
      if (!cyberWatch) throw new Error('Missing Cyber Watch snapshot');
      return shell(renderToStaticMarkup(createElement(CyberWatchContent, { data: cyberWatch, language: page.language })), page.language, false, false,
        page.language === 'tr' ? cyberWatchPaths.en : cyberWatchPaths.tr);
    case pageKey(beginnerGuide.path):
      return shell(renderToStaticMarkup(createElement(BeginnerGuideContent)));
    case pageKey(turkishGuide.path):
      return shell(renderToStaticMarkup(createElement(TurkishGuideContent)), 'tr');
    case pageKey(hallOfFamePaths.en):
    case pageKey(hallOfFamePaths.tr):
      return shell(renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [hallOfFamePaths[page.language ?? 'en']] },
        createElement(HallOfFameContent, { language: page.language }))), page.language);
    case '/community':
    case '/topluluk':
      return shell(renderToStaticMarkup(createElement(CommunityContent, { language: page.language })), page.language);
    case '/tr':
    case '/':
      return shell(renderToStaticMarkup(createElement(Hero, { language: page.language }))
        + renderToStaticMarkup(createElement(CommunityPaths, { language: page.language }))
        + renderToStaticMarkup(createElement(LatestContent, { language: page.language, optimized: true }))
        + renderToStaticMarkup(createElement(SecurityNews, { language: page.language }))
        + renderToStaticMarkup(createElement(CommunityImpact, { language: page.language })), page.language, true);
    case '/blog':
    case '/tr/blog': {
      const copy = blogCopy[page.language];
      const guide = page.language === 'tr' ? turkishGuide : beginnerGuide;
      const altLanguage = page.language === 'tr' ? 'en' : 'tr';
      const altLabel = altLanguage === 'en' ? 'English' : 'Türkçe';
      const intro = `<header class="page-masthead mb-8"><h1 class="text-4xl font-bold">${e(copy.title)}</h1><p>${e(copy.intro)}</p><p>${link(copy.guide, guide.path)} · <a class="underline" href="${blogPaths[altLanguage]}" lang="${altLanguage}" hreflang="${altLanguage}">${altLabel}</a></p></header>`;
      return shell(`${intro}${articleList(blogs)}<p class="mt-8">${link(copy.contribute, copy.contributePath)}</p>`, page.language);
    }
    case '/events':
    case '/tr/events': {
      const recording = getPastEvents().find(({ youtubeUrl }) => youtubeUrl);
      const watch = recording ? `<p>${link(tr ? 'Son etkinlik kaydını izle' : 'Watch the latest event recording', eventPath(recording.id))}</p>` : '';
      const empty = tr ? 'Sıradaki etkinliğin tarihi henüz belli değil.' : 'We haven’t announced the next event yet.';
      return shell(`${masthead}<p>${link(tr ? 'Duyuruları Telegram’da takip et' : 'Get event announcements on Telegram', telegramUrl)}</p>${getUpcomingEvents().length ? '' : `<p>${empty}</p>`}${watch}${renderToStaticMarkup(createElement(RecentCommunityVideos, { language: page.language }))}${eventList(getAllEvents())}`, page.language);
    }
    case '/about':
    case '/tr/about':
      return shell(renderToStaticMarkup(createElement(About, { language: page.language })), page.language);
    case '/programs':
    case '/tr/programs': {
      const tracks = learningTracks.map((track) => {
        const content = tr ? track.tr : track;
        return `<li><h3>${e(content.title)}</h3><p>${e(content.description)}</p><p>${e(content.outcome)}</p><p>${link(tr ? 'Bu kaynaklarla başla' : 'Start with these resources', `${beginnerGuide.path}#${track.section}`)}</p></li>`;
      }).join('');
      const career = `<section id="career" class="scroll-mt-24">${renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [sitePaths.programs[page.language]] }, createElement(Career, { language: page.language, endpoint })))}</section>`;
      return shell(`${masthead}${guideLink}${section('learning-tracks', tr ? 'Bir konu seç' : 'Pick a topic', `<ul class="space-y-4">${tracks}</ul>`)}${career}`, page.language);
    }
    case '/teams':
    case '/tr/teams':
      return shell(`${masthead}${section('team', tr ? 'Ekibimiz' : 'Core team', `<ul>${gallipoliProfiles.map((member) => `<li>${link(member.displayName, profilePath(member.username))} · ${e(roleLabel(member.role, page.language))} · <span lang="en">${e(member.gid)}</span></li>`).join('')}</ul>`)}${section('mentors', tr ? 'Mentorlarımız' : 'Mentors', `<ul>${mentors.map((mentor) => `<li>${e(mentor.name)} · <span lang="en">${e(mentor.role)}</span></li>`).join('')}</ul>`)}`, page.language);
    case '/contact':
    case '/tr/contact':
      return shell(renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: [sitePaths.contact[page.language]] },
        createElement(Contact, { language: page.language, endpoint, staticView: true })))
        + renderToStaticMarkup(createElement(SocialSection, { language: page.language })), page.language, false, true);
    default:
      return shell(intro);
  }
}
