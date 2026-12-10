import { SecurityNews } from '../src/components/SecurityNews';
import { LatestContent } from '../src/components/LatestContent';
import { ApplicationForm } from '../src/components/ApplicationForm';
import { BeginnerGuideContent } from '../src/pages/BeginnerGuide';
import { beginnerGuide, beginnerSectionForArticle } from '../src/data/beginnerGuide';
import { youtubeViewsLabel } from '../src/data/youtubeViews';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { blogs } from '../src/data/blogs';
import { learningTracks } from '../src/data/programs';
import { mentors, team } from '../src/data/team';
import { careerFormHelpText, careerFormUrl, careerInquiryLink, contactEmail } from '../src/data/career';
import { getAllEvents, getEventById } from '../src/data/events';
import { getPageMeta } from '../src/data/pages';
import { articlePath, eventPath, pageKey } from '../src/data/routes';
import { communityDescription, communityTagline } from '../src/data/community';
import { communityChannels, telegramUrl } from '../src/data/communityChannels';
import { articleMarkdownOptions, articleUrlTransform, parseArticleMarkdown } from '../src/utils/articleMarkdown';
import { youtubeEmbedUrl, youtubeVideoId } from '../src/utils/youtube';
import { escapeHtml as e } from './html';

const navItems = [
  ['Home', '/'], ['About', '/about/'], ['Programs', '/programs/'], ['Events', '/events/'],
  ['Blog', '/blog/'], ['Team', '/teams/'], ['Contact', '/contact/'],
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

function shell(body: string) {
  return `<div class="min-h-screen bg-canvas text-ink"><nav aria-label="Main navigation" lang="en" class="mx-auto flex max-w-5xl flex-wrap gap-4 px-5 pt-5">${navItems.map(([label, url]) => link(label, url)).join('')}</nav><main id="main-content" class="mx-auto w-full max-w-5xl px-5 py-10">${body}</main></div>`;
}

export async function readStaticArticle(path: string, outputDir: string) {
  const slug = path.slice('/blog/'.length);
  const source = await readFile(resolve(outputDir, 'blogs', `${slug}.md`), 'utf8');
  const article = parseArticleMarkdown(source);
  if (!article.content.trim()) throw new Error(`Empty article: ${path}`);
  return { slug, ...article };
}

export function renderStaticContent(path: string, article?: Awaited<ReturnType<typeof readStaticArticle>>, endpoint?: string) {
  const page = getPageMeta(path);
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
    const headingId = article.headingId ? ` id="${e(article.headingId)}"` : '';
    return shell(`<article class="prose prose-invert prose-a:text-brand max-w-none break-words"><header><h1${headingId}>${e(article.sourceTitle ?? page.headline)}</h1></header>${markup}</article>${guide}<p class="mt-6">${link('← Back to Blog List', '/blog/')}</p>`);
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
    return shell(`${title}${player}<p>${eventDate(event)} · ${e(event.instructor)}</p>${description}${agenda}<p class="mt-6">${link('All events', '/events/')}</p>`);
  }

  const careerForm = endpoint && (path === '/programs' || path === '/contact') ? renderToStaticMarkup(createElement(ApplicationForm, { endpoint, type: 'career' })) : '';
  const guestForm = endpoint && path === '/contact' ? renderToStaticMarkup(createElement(ApplicationForm, { endpoint, type: 'guest' })) : '';
  const help = endpoint ? 'Need help applying?' : careerFormHelpText;
  const guideLink = `<p class="mb-5">${link(beginnerGuide.title, beginnerGuide.path)}</p>`;
  switch (path) {
    case pageKey(beginnerGuide.path):
      return shell(renderToStaticMarkup(createElement(BeginnerGuideContent)));
    case '/':
      return shell(`<section id="hero" class="relative isolate flex h-[calc(100svh-8rem)] min-h-[420px] items-center justify-center overflow-hidden px-4 pb-10 text-center"><img src="/assets/scene-poster.webp" alt="" class="absolute inset-0 -z-20 h-full w-full object-cover"><div class="absolute inset-0 -z-10 bg-black/[0.65]"></div><div><h1 class="text-5xl font-bold text-ink sm:text-6xl md:text-8xl">GALLIPOLI</h1><p class="mt-6 font-mono text-lg text-ink md:text-2xl">&lt; ${e(communityTagline)} /&gt;</p><a class="brand-action mt-12 inline-block rounded-lg px-8 py-4 font-mono text-lg" href="${e(telegramUrl)}">Join Gallipoli_</a></div><a href="#latest" class="hero-latest-link">Latest from Gallipoli <span aria-hidden="true">↓</span></a></section>${renderToStaticMarkup(createElement(LatestContent))}${renderToStaticMarkup(createElement(SecurityNews))}`);
    case '/blog':
      return shell(`${masthead}${guideLink}${articleList(blogs)}`);
    case '/events':
      return shell(`${masthead}${eventList(getAllEvents())}`);
    case '/about':
      return shell(`${masthead}<p>${e(communityDescription.en)}</p>${section('impact', 'Our Impact', `<p>${youtubeViewsLabel} Total Views</p>`)}${section('timeline', 'Gallipoli History_', '<p>The Gallipoli community was initially established in June 2024.</p>')}`);
    case '/programs':
      return shell(`${masthead}${guideLink}${section('learning-tracks', 'Learning tracks', `<ul class="space-y-4">${learningTracks.map((track) => `<li><h3>${e(track.title)}</h3><p>${e(track.description)}</p></li>`).join('')}</ul>`)}${section('career', 'Career Matching Program', `<p>Share your cybersecurity interests and career goals with the Gallipoli team.</p>${careerForm || `<p>${link('Apply via Google Form_', careerFormUrl)}</p>`}<p>${e(help)} ${link('Email the team', careerInquiryLink)}.</p>`)}`);
    case '/teams':
      return shell(`${masthead}${section('team', 'Core team', `<ul>${team.map((member) => `<li>${e(member.name)} · ${e(member.role)}</li>`).join('')}</ul>`)}${section('mentors', 'Mentors', `<ul>${mentors.map((mentor) => `<li>${e(mentor.name)} · ${e(mentor.role)}</li>`).join('')}</ul>`)}`);
    case '/contact':
      return shell(`${masthead}<p>${link(contactEmail, `mailto:${contactEmail}`)}</p>${section('career', 'Career Matching Program', `<p>${link('Learn about the program', '/programs/#career')}</p>${careerForm}<p>${e(help)} ${link('Email the team', careerInquiryLink)}.</p>`)}${guestForm ? section('guest', 'Guest speaker proposal', guestForm) : ''}${section('social', 'Connect with Gallipoli', `<ul>${communityChannels.map(({ name, url }) => `<li>${link(name, url)}</li>`).join('')}</ul>`)}`);
    default:
      return shell(intro);
  }
}
