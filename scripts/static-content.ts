import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { blogs, formatArticleDate, getRelatedArticles } from '../src/data/blogs';
import { learningTracks } from '../src/data/programs';
import { mentors, team } from '../src/data/team';
import { contactEmail, careerApplicationLink } from '../src/data/career';
import { getAllEvents, getEventById } from '../src/data/events';
import { detailBreadcrumbs, getPageMeta } from '../src/data/pages';
import { articlePath, blogFeedPath, eventPath } from '../src/data/routes';
import { communityDescription, communityGuide, communityTagline, getStarterArticles } from '../src/data/community';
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

function breadcrumbs(path: string) {
  const items = detailBreadcrumbs(path);
  return items.length ? `<nav aria-label="Breadcrumb" class="mb-5"><ol>${items.map(({ title, path }, index) =>
    index === items.length - 1
      ? `<li aria-current="page">${e(title)}</li>`
      : `<li>${link(title, path)}</li>`
  ).join('')}</ol></nav>` : '';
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

function renderCommunityGuide(language: 'en' | 'tr') {
  const title = language === 'tr' ? 'Gallipoli’de neler bulabilirsiniz?' : 'What you can find at Gallipoli';
  const entries = communityGuide[language].map(({ title, text, label, path }) =>
    `<div class="mt-4"><h3 class="text-xl font-semibold">${e(title)}</h3><p>${e(text)}</p>${link(label, path)}</div>`
  ).join('');
  const starterTitle = language === 'tr' ? 'Başlangıç yazıları' : 'Articles to start with';
  const starterArticles = getStarterArticles(language).map(({ title, path, language: articleLanguage }) =>
    `<li><a class="underline" href="${e(path)}" lang="${articleLanguage}" hreflang="${articleLanguage}">${e(title)}</a></li>`
  ).join('');
  return section('community-guide', title, `${entries}<div class="mt-4"><h3 class="text-xl font-semibold">${starterTitle}</h3><ul>${starterArticles}</ul></div>`);
}

function shell(body: string) {
  return `<div class="min-h-screen bg-black text-white"><nav aria-label="Main navigation" lang="en" class="mx-auto flex max-w-5xl flex-wrap gap-4 px-5 pt-5">${navItems.map(([label, url]) => link(label, url)).join('')}</nav><main id="main-content" class="mx-auto w-full max-w-5xl px-5 py-10">${body}</main></div>`;
}

export async function readStaticArticle(path: string, outputDir: string) {
  const slug = path.slice('/blog/'.length);
  const source = await readFile(resolve(outputDir, 'blogs', `${slug}.md`), 'utf8');
  const article = parseArticleMarkdown(source);
  if (!article.content.trim()) throw new Error(`Empty article: ${path}`);
  return { slug, ...article };
}

export function renderStaticContent(path: string, article?: Awaited<ReturnType<typeof readStaticArticle>>) {
  const page = getPageMeta(path);
  const title = `<h1 class="mb-4 text-4xl font-bold">${e(page.headline)}</h1>`;
  const intro = `${title}<p class="mb-5">${e(page.description)}</p>`;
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
    const blog = blogs.find((entry) => entry.slug === article.slug);
    const related = blog ? getRelatedArticles(blog) : [];
    const relatedTitle = page.language === 'tr' ? 'İlgili yazılar' : 'Related articles';
    const relatedLinks = related.length ? section('related-articles', relatedTitle, `<ul>${related.map((entry) =>
      `<li>${link(entry.title, articlePath(entry.slug))}</li>`
    ).join('')}</ul>`) : '';
    const published = page.publishedAt
      ? ` · <time datetime="${e(page.publishedAt)}">${e(formatArticleDate(page.publishedAt, page.language))}</time>`
      : '';
    const headingId = article.headingId ? ` id="${e(article.headingId)}"` : '';
    return shell(`${breadcrumbs(path)}<article class="prose prose-invert max-w-none break-words"><header><h1${headingId}>${e(page.headline)}</h1><p>${e(page.author ?? '')}${published}</p></header>${markup}</article>${relatedLinks}<p class="mt-6">${link(page.language === 'tr' ? 'Tüm yazılar' : 'All articles', '/blog/')}</p>`);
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
    return shell(`${breadcrumbs(path)}${title}${player}<p>${eventDate(event)} · ${e(event.instructor)}</p>${description}${agenda}<p class="mt-6">${link('All events', '/events/')}</p>`);
  }

  switch (path) {
    case '/':
      return shell(`<section class="relative isolate flex min-h-[calc(100svh-8rem)] items-center justify-center overflow-hidden px-4 text-center"><img src="/assets/scene-poster.webp" alt="" class="absolute inset-0 -z-20 h-full w-full object-cover"><div class="absolute inset-0 -z-10 bg-black/40"></div><div><h1 class="bg-gradient-to-r from-custom-cyan via-white to-custom-cyan bg-clip-text text-5xl font-bold text-transparent sm:text-6xl md:text-8xl">GALLIPOLI</h1><p class="mt-6 font-mono text-lg text-custom-cyan/90 md:text-2xl">&lt; ${e(communityTagline)} /&gt;</p><a class="mt-12 inline-block rounded-lg border-2 border-custom-cyan/50 bg-custom-cyan/10 px-8 py-4 font-mono text-lg text-custom-cyan" href="${e(telegramUrl)}">Join Gallipoli_</a></div></section><p class="py-3 text-center text-sm"><a class="underline" href="/tr/" hreflang="tr" lang="tr">Türkçe</a></p>`);
    case '/blog':
      return shell(`${intro}<p class="mb-5">${link('Subscribe via RSS', blogFeedPath)}</p>${articleList(blogs)}`);
    case '/events':
      return shell(`${intro}${eventList(getAllEvents())}`);
    case '/about':
      return shell(`${intro}<a class="underline" href="/tr/" hreflang="tr" lang="tr">Türkçe</a><p>${e(communityDescription.en)}</p>${renderCommunityGuide('en')}${section('timeline', 'Gallipoli history', '<p>The community started in June 2024 and subsequently began hosting public sessions and mentorship programs.</p>')}`);
    case '/tr':
      return shell(`${intro}<a class="underline" href="/about/" hreflang="en" lang="en">English</a>${renderCommunityGuide('tr')}`);
    case '/programs':
      return shell(`${intro}${section('learning-tracks', 'Learning tracks', `<ul class="space-y-4">${learningTracks.map((track) => `<li><h3>${e(track.title)}</h3><p>${e(track.description)}</p></li>`).join('')}</ul>`)}${section('career', 'Career Matching Program', `<p>Share your cybersecurity interests and career goals with the Gallipoli team.</p><p>${link('Apply by email', careerApplicationLink)}</p>`)}`);
    case '/teams':
      return shell(`${intro}${section('team', 'Core team', `<ul>${team.map((member) => `<li>${e(member.name)} · ${e(member.role)}</li>`).join('')}</ul>`)}${section('mentors', 'Mentors', `<ul>${mentors.map((mentor) => `<li>${e(mentor.name)} · ${e(mentor.role)}</li>`).join('')}</ul>`)}`);
    case '/contact':
      return shell(`${intro}<p>${link(contactEmail, `mailto:${contactEmail}`)}</p>${section('social', 'Connect with Gallipoli', `<ul>${communityChannels.map(({ name, url }) => `<li>${link(name, url)}</li>`).join('')}</ul>`)}`);
    default:
      return shell(intro);
  }
}
