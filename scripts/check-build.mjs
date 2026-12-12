import { eligibleHomeContent, selectHomeContent } from '../src/utils/homeRotation.ts';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const dist = new URL('../dist/', import.meta.url);
const origin = 'https://gallipoli.xyz';
const readOutput = (path) => readFile(new URL(path, dist), 'utf8');
const readPage = (pathname) => readOutput(`${pathname.slice(1)}index.html`);
const xmlUrls = (source) => [...source.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
const sitemap = xmlUrls(await readOutput('sitemap.xml'));
const videoSitemap = xmlUrls(await readOutput('video-sitemap.xml'));

assert.ok(sitemap.length > 0, 'The sitemap must contain pages');
assert.equal(new Set(sitemap.map((url) => url.href)).size, sitemap.length, 'Duplicate URL in sitemap');
assert.equal(new Set(videoSitemap.map((url) => url.href)).size, videoSitemap.length, 'Duplicate URL in video sitemap');
assert.ok(videoSitemap.length > 0, 'The video sitemap must contain recorded events');
const canonicalPaths = new Set(sitemap.map((url) => url.pathname));
const videoPaths = new Set(videoSitemap.map((url) => url.pathname));

for (const url of videoSitemap) {
  assert.equal(url.origin, origin);
  assert.ok(canonicalPaths.has(url.pathname), `Video URL missing from sitemap: ${url.pathname}`);
}

const home = await readPage('/');
for (const [pathname, locale, guide, watch, contact] of [
  ['/', 'en', '/getting-started-in-cybersecurity/', '/cyber-watch/', '/contact/'],
  ['/tr/', 'tr', '/siber-guvenlige-baslangic/', '/tr/cyber-watch/', '/tr/contact/'],
]) {
  const page = await readPage(pathname);
  const footer = page.match(/<footer id="site-footer"[^>]*>.*?<\/footer>/s)?.[0];
  assert.ok(footer?.includes(`lang="${locale}"`), `Missing localized footer on ${pathname}`);
  for (const href of [guide, watch, contact, '/feed.xml', '#top']) {
    assert.ok(footer.includes(`href="${href}"`), `Missing footer link ${href} on ${pathname}`);
    if (href.startsWith('/') && href.endsWith('/')) assert.ok(canonicalPaths.has(href), `Non-canonical footer link ${href}`);
  }
  assert.equal((footer.match(/href="https:\/\/www\.zeroknowledges\.com\/"/g) ?? []).length, 1, 'Expected one supporter link');
  assert.match(footer, locale === 'tr'
    ? />Zero Knowledge Security<\/a> desteğiyle/
    : /Supported by <a[^>]*>Zero Knowledge Security<\/a>/);
  assert.ok(page.includes('id="top"'), 'Missing visible top anchor');
}

assert.match(home, /id="hero".*?data-track="join_click".*?id="latest"/s, 'The opening must offer participation before the latest content');
assert.ok(home.includes('/getting-started-in-cybersecurity/'));
const latestArticleLinks = [...home.matchAll(/href="(\/blog\/[^"/]+\/)"/g)].map(([, href]) => href);
const releases = JSON.parse(await readOutput('youtube-releases.json'));
assert.equal(latestArticleLinks.length, 3, 'Expected three article links on the home page');
assert.ok(latestArticleLinks.every((href) => canonicalPaths.has(href)), 'Latest articles must link to canonical pages');
const latestVideoIds = [...home.matchAll(/href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})"/g)]
  .map(([, id]) => id);
assert.equal(latestVideoIds.length, 3, 'Expected three YouTube links on the home page');
const homepageRotationDay = Number(home.match(/id="latest" data-rotation-day="(\d+)"/)?.[1]);
assert.ok(Number.isInteger(homepageRotationDay), 'Missing UTC rotation day');
const eventVideoIds = [...(await readOutput('video-sitemap.xml'))
  .matchAll(/<video:player_loc>https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})<\/video:player_loc>/g)]
  .map(([, id]) => id);
const videoPool = [...new Set([...releases.map(({ id }) => id), ...eventVideoIds])]
  .map((id) => ({ href: `https://www.youtube.com/watch?v=${id}` }));
const articlePool = [...canonicalPaths].filter((path) => /^\/blog\/[^/]+\/$/.test(path)).map((href) => ({ href }));
for (const [pool, selected] of [
  [articlePool, latestArticleLinks],
  [videoPool, latestVideoIds.map((id) => `https://www.youtube.com/watch?v=${id}`)],
]) {
  const eligible = eligibleHomeContent(pool, homepageRotationDay);
  const nextDay = eligibleHomeContent(pool, homepageRotationDay + 1);
  assert.ok(eligible.length >= 6 && nextDay.length >= 6, 'Both day groups need two distinct visits');
  assert.ok(selected.every((href) => eligible.some((entry) => entry.href === href)), 'Home cards must belong to today’s group');
  const first = selectHomeContent(pool, homepageRotationDay, 3);
  const second = selectHomeContent(pool, homepageRotationDay, 3, first.history);
  assert.ok(second.items.every(({ href }) => !first.items.some((entry) => entry.href === href)), 'Two visits should rotate all three cards');
  assert.ok(nextDay.every(({ href }) => !eligible.some((item) => item.href === href)), 'Daily pools must not overlap');
}


const securityNews = JSON.parse(await readOutput('security-news.json'));
const newsSection = home.match(/<section id="security-news"[^>]*>.*?<\/section>/s)?.[0];
assert.ok(newsSection, 'Security news must render in the static homepage');
assert.ok(Number.isFinite(Date.parse(securityNews.updatedAt)), 'Invalid news refresh date');
assert.ok(securityNews.articles.length > 0 && securityNews.articles.length <= 6);
const newsList = newsSection.match(/<ul id="security-news-articles"[^>]*>.*?<\/ul>/s)?.[0];
assert.ok(newsList, 'Missing the article card list');
const newsLinks = [...newsList.matchAll(/href="([^"]+)"/g)].map(([, href]) =>
  href.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'));
assert.deepEqual(newsLinks, securityNews.articles.map(({ url }) => url), 'News cards must link directly to the original articles');
assert.equal(new Set(newsLinks).size, newsLinks.length, 'Duplicate news links');
const newsPublishers = new Map();
for (const href of newsLinks) {
  const { hostname, protocol } = new URL(href);
  assert.match(protocol, /^https?:$/);
  assert.doesNotMatch(hostname, /(^|\.)lobste\.rs\.?$/);
  const publisher = hostname.replace(/^www\./, '').replace(/\.$/, '');
  newsPublishers.set(publisher, (newsPublishers.get(publisher) ?? 0) + 1);
  assert.ok(newsPublishers.get(publisher) <= 2, `Too many articles from ${publisher}`);
}
const alertHref = newsSection.match(/<a id="security-alert" href="([^"]+)"/)?.[1];
assert.equal(alertHref, securityNews.alert?.url, 'Security alert must link to the official advisory catalog');
if (alertHref) assert.equal(new URL(alertHref).hostname, 'www.cisa.gov');

const watchHtml = await readPage('/cyber-watch/');
const watchData = JSON.parse(await readOutput('cyber-watch-data.json'));
const watchArchive = JSON.parse(await readOutput('cyber-watch-archive.json'));
assert.ok(canonicalPaths.has('/cyber-watch/'), 'Cyber Watch must appear in the sitemap');
assert.ok(home.includes('href="/cyber-watch/"'), 'Home must link to Cyber Watch');
assert.match(watchHtml, /<h1[^>]*>Cyber Watch<\/h1>/);
assert.match(watchHtml, /id="watch-updates"/);
assert.match(watchHtml, /id="cyber-watch-sources"/);
const turkishWatchHtml = await readPage('/tr/cyber-watch/');
assert.ok(canonicalPaths.has('/tr/cyber-watch/'), 'Turkish Cyber Watch must appear in the sitemap');
assert.match(turkishWatchHtml, /<html lang="tr">/);
assert.match(turkishWatchHtml, /<h2[^>]*>Neler değişti\?<\/h2>/);
assert.ok(turkishWatchHtml.includes('href="/cyber-watch/"'), 'Turkish dashboard must link to its English counterpart');
assert.ok(watchHtml.includes('href="/tr/cyber-watch/"'), 'English dashboard must link to its Turkish counterpart');
assert.ok((await readPage('/tr/')).includes('href="/tr/cyber-watch/"'), 'Turkish homepage must link to the localized dashboard');

assert.equal(watchData.version, 1);
assert.ok(watchData.events.length > 0);
assert.ok(watchData.events.length <= watchArchive.events.length);
assert.equal(watchData.publishedAt, watchArchive.publishedAt);
assert.equal(new Set(watchArchive.events.map(({ id }) => id)).size, watchArchive.events.length);
assert.deepEqual(watchData.sources.map(({ id }) => id), [
  'bleepingcomputer', 'trailofbits', 'ncsc', 'lobsters', 'kev', 'github', 'msrc', 'cloudflare',
]);
for (const event of watchArchive.events) {
  assert.match(event.id, /^[0-9a-f]{20}$/);
  assert.ok(Date.parse(event.firstAt) <= Date.parse(event.updatedAt));
  assert.ok(event.updates.length);
  for (const url of [event.url, ...event.updates.map((update) => update.url)]) {
    const { hostname, protocol } = new URL(url);
    assert.match(protocol, /^https?:$/);
    assert.doesNotMatch(hostname, /(^|\.)lobste\.rs\.?$/);
  }
  if (event.kind === 'service') assert.equal(event.confirmed, false);
  if (event.withdrawn) assert.equal(event.fixed, false);
}
const firstWatchCard = watchData.events.find((event) =>
  Date.parse(event.updatedAt) >= Date.parse(watchData.publishedAt) - 86_400_000);
if (firstWatchCard) assert.ok(watchHtml.includes(`id="watch-${firstWatchCard.id}"`), 'Missing prerendered watch card');

const articleCount = sitemap.filter((url) => url.pathname.startsWith('/blog/') && url.pathname !== '/blog/').length;
const eventCount = sitemap.filter((url) => url.pathname.startsWith('/events/') && url.pathname !== '/events/').length;

await Promise.all(sitemap.map(async (url) => {
  const { pathname } = url;
  assert.equal(url.origin, origin);
  assert.ok(pathname.endsWith('/') && !url.search && !url.hash, `Non-canonical URL: ${url.href}`);
  const html = await readPage(pathname);
  assert.equal([...html.matchAll(/<link rel="canonical"/g)].length, 1, pathname);
  assert.ok(html.includes(`<link rel="canonical" href="${url.href}">`), `Missing canonical for ${pathname}`);
  assert.ok(html.includes(`<meta property="og:url" content="${url.href}">`), `Missing Open Graph URL for ${pathname}`);
  assert.match(html, /<html lang="(?:en|tr)">/, `Missing language for ${pathname}`);
  assert.match(html, /<meta property="og:locale" content="(?:en_US|tr_TR)">/, `Missing locale for ${pathname}`);
  assert.match(html, /<meta name="twitter:title" content="[^"]+">/, `Missing share title for ${pathname}`);
  assert.doesNotMatch(html, /(?:src|href)="\/src\//, `Development asset in ${pathname}`);
  assert.doesNotMatch(html, /<meta name="robots" content="noindex"/, `Indexable page marked noindex: ${pathname}`);
  assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, `Expected one H1 for ${pathname}`);

  const shareTag = (key) => {
    const matches = [...html.matchAll(new RegExp(`<meta property="${key}" content="([^"]+)">`, 'g'))];
    assert.equal(matches.length, 1, `Expected a single ${key} for ${pathname}`);
    return matches[0][1];
  };
  const sharedTitle = shareTag('og:title');
  const sharedDescription = shareTag('og:description');
  if (pathname === '/') {
    assert.equal(sharedTitle, 'Gallipoli | Volunteer Cybersecurity Community');
    assert.ok(!sharedDescription.includes('gallipoli.xyz'), 'Repeated URL in homepage share description');
  }
  assert.ok(shareTag('og:image:alt'));
  const imageUrl = new URL(shareTag('og:image'));
  assert.equal(imageUrl.protocol, 'https:', `Insecure share image for ${pathname}`);
  if (imageUrl.origin === origin) {
    const imagePath = new URL(imageUrl.pathname.slice(1), dist);
    if (imageUrl.pathname.startsWith('/assets/social/v2/articles/') ||
        imageUrl.pathname === '/assets/gallipoli-share-v2.jpg') {
      assert.equal(shareTag('og:image:type'), 'image/jpeg');
      const metadata = await sharp(await readFile(imagePath)).metadata();
      assert.equal(metadata.format, 'jpeg');
      assert.equal(String(metadata.width), shareTag('og:image:width'));
      assert.equal(String(metadata.height), shareTag('og:image:height'));
      assert.deepEqual([metadata.width, metadata.height], [1200, 630]);
    } else {
      await access(imagePath);
    }
  }

  const schema = html.match(/<script id="page-structured-data" type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
  assert.ok(schema, `Missing structured data for ${pathname}`);
  const graph = JSON.parse(schema)['@graph'];
  assert.equal(graph.filter((node) => node['@id'] === `${url.href}#webpage`).length, 1);
  assert.ok(graph.some((node) => node['@type'] === 'Organization'));
  assert.ok(graph.some((node) => node['@type'] === 'WebSite'));

  if (/^\/blog\/[^/]+\/$/.test(pathname)) {
    await access(new URL(`blogs/${pathname.split('/')[2]}.md`, dist));
    assert.match(html, /<article[^>]*>.*?<\/header>\s*<(?:p|h2|blockquote|ul|ol|div|pre)\b/s, `Missing static article body: ${pathname}`);
    const payload = html.match(/<script id="initial-article" type="application\/json">([^<]+)<\/script>/)?.[1];
    assert.ok(payload, `Missing inline article content: ${pathname}`);
    const snapshot = JSON.parse(payload);
    assert.ok(snapshot.slug === pathname.split('/')[2] && typeof snapshot.content === 'string' && snapshot.content.trim());
    const article = graph.find((node) => node['@type'] === 'BlogPosting');
    assert.ok(article?.author?.name && article.headline && article.url === url.href, `Incomplete Article schema: ${pathname}`);
    if (article.datePublished) {
      assert.ok(Number.isFinite(Date.parse(article.datePublished)), `Invalid article publication date: ${pathname}`);
      assert.ok(html.includes(`property="article:published_time" content="${article.datePublished}"`), `Missing share date: ${pathname}`);
    }
  }
  if (/^\/events\/[^/]+\/$/.test(pathname)) {
    const event = graph.find((node) => node['@type'] === 'EducationEvent');
    assert.ok(event?.performer.name && event.url === url.href, `Incomplete event schema: ${pathname}`);
    assert.ok(event.startDate.endsWith('+03:00') && Number.isFinite(Date.parse(event.startDate)), `Invalid event date: ${pathname}`);
    assert.ok(html.includes(`datetime="${event.startDate}"`), `Event date differs from static HTML: ${pathname}`);
  }
  if (videoPaths.has(pathname)) {
    const video = graph.find((node) => node['@type'] === 'VideoObject');
    assert.ok(video?.thumbnailUrl && Number.isFinite(Date.parse(video.uploadDate)) && video.embedUrl, `Invalid video metadata: ${pathname}`);
    assert.ok(html.includes(`src="${video.embedUrl}"`), `Missing static video player: ${pathname}`);
  }
}));

for (const [hub, type, count] of [['/blog/', 'blog', articleCount], ['/events/', 'events', eventCount]]) {
  const html = await readPage(hub);
  const links = html.match(new RegExp(`href="/${type}/[^/"]+/"`, 'g')) ?? [];
  assert.equal(new Set(links).size, count, `Hub does not expose every canonical ${type} link without JavaScript`);
}

for (const [alias, target] of [['career', '/programs/#career'], ['timeline', '/about/#timeline'], ['social', '/contact/#social']]) {
  const html = await readPage(`/${alias}/`);
  assert.ok(html.includes(`<meta http-equiv="refresh" content="0;url=${target}">`), `Missing static redirect: ${alias}`);
  assert.ok(!canonicalPaths.has(`/${alias}/`));
  const [path, fragment] = target.split('#');
  assert.ok((await readPage(path)).includes(`id="${fragment}"`), `Redirect target is missing: ${target}`);
}

assert.ok(!canonicalPaths.has('/coming-soon/'));
assert.match(await readPage('/coming-soon/'), /name="robots" content="noindex"/);
const missingPage = await readOutput('404.html');
assert.match(missingPage, /name="robots" content="noindex"/);
assert.doesNotMatch(missingPage, /rel="canonical"|sessionStorage\.redirect|\/src\/main\.tsx/);

for (const path of ['/programs/', '/contact/']) {
  assert.match(await readPage(path), /mailto:contact@gallipoli\.xyz\?subject=Career%20Matching%20Program%20application%20access/);
  assert.doesNotMatch(await readPage(path), /edit_requested|Apply via Google Form/);
}

for (const path of ['programs', 'events', 'teams', 'contact']) {
  const local = await readPage(`/tr/${path}/`);
  assert.match(local, /<html lang="tr">/);
  assert.ok(local.includes(`hreflang="en" href="${origin}/${path}/"`));
  assert.ok((await readPage(`/${path}/`)).includes(`hreflang="tr" href="${origin}/tr/${path}/"`));
}

for (const path of ['/contact/', '/tr/contact/', '/programs/', '/tr/programs/', '/community/', '/topluluk/']) {
  const page = await readPage(path);
  const links = [...page.matchAll(/<a\b[^>]*\shref="(mailto:contact@gallipoli\.xyz[^"]*)"[^>]*>[\s\S]*?<\/a>/g)];
  assert.ok(links.length, `Missing email link in ${path}`);
  for (const [anchor, href] of links) {
    assert.ok(page.includes(`<!--email_off-->${anchor}<!--/email_off-->`), `Cloudflare can rewrite an email link in ${path}`);
    const url = new URL(href.replaceAll('&amp;', '&'));
    assert.equal(url.pathname, 'contact@gallipoli.xyz');
    if (href.includes('&amp;body=')) {
      const body = url.searchParams.get('body');
      assert.ok(body && body.includes('\r\n') && !body.replaceAll('\r\n', '').includes('\n'), `Malformed mail body in ${path}`);
    }
  }
}

for (const path of ['/contact/', '/tr/contact/']) {
  const html = await readPage(path);
  assert.match(html, /data-static-contact=""/, `Missing first-load contact layout: ${path}`);
  for (const tab of ['contact', 'career', 'guest']) {
    assert.ok(html.includes(`data-contact-tab="${tab}"`), `Missing contact tab: ${tab}`);
    assert.ok(html.includes(`data-contact-panel="${tab}"`), `Missing contact panel: ${tab}`);
  }
  assert.ok(html.includes('id="social"'), `Missing social cards: ${path}`);
}

const teamPage = await readPage('/teams/');
const profilePaths = [...new Set([...teamPage.matchAll(/href="(\/id\/[a-z0-9-]+\/)"/g)].map(([, href]) => href))];
assert.ok(profilePaths.length > 0, 'The team page must link to Gallipoli ID profiles');
const turkishTeamPage = await readPage('/tr/teams/');
assert.ok(profilePaths.every((path) => turkishTeamPage.includes(`href="${path}"`)), 'The Turkish team page must link to every profile');
let indexedProfiles = 0;
for (const path of profilePaths) {
  const html = await readPage(path);
  const gid = html.match(/Gallipoli ID · (GID-[1-9]\d*)/)?.[1];
  assert.ok(gid && teamPage.includes(gid), `Missing Gallipoli ID on ${path}`);
  assert.match(html, /<meta property="og:type" content="profile">/, `Missing profile share type: ${path}`);
  if (!canonicalPaths.has(path)) {
    assert.match(html, /<meta name="robots" content="noindex"/, `Profile without verified evidence must stay out of search: ${path}`);
    continue;
  }
  indexedProfiles += 1;
  const graph = JSON.parse(html.match(/<script id="page-structured-data" type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
  const person = graph.find((node) => node['@type'] === 'Person');
  assert.equal(person?.identifier, gid, `Incomplete Person schema: ${path}`);
  assert.ok(person.knowsAbout.length > 0, `Indexed profile without verified skills: ${path}`);
  assert.equal(graph.find((node) => node['@type'] === 'ProfilePage')?.mainEntity['@id'], person['@id']);
  for (const [, proof] of html.matchAll(/href="(\/(?:blog|events)\/[^"/]+\/)"/g)) {
    assert.ok(canonicalPaths.has(proof), `Evidence links to a missing page: ${proof} on ${path}`);
  }
}
assert.ok(indexedProfiles > 0, 'Expected at least one indexed Gallipoli ID profile');

const endpoint = process.env.VITE_APPLICATION_ENDPOINT;
if (endpoint) {
  const action = `action="${endpoint}" method="post"`;
  const programs = await readPage('/programs/');
  const contact = await readPage('/contact/');
  assert.ok(programs.includes(action) && programs.includes('name="application_type" value="career"'));
  assert.ok(contact.includes(action) && contact.includes('name="application_type" value="guest"'));
  const turkishContact = await readPage('/tr/contact/');
  assert.ok(turkishContact.includes(action) && turkishContact.includes('aria-label="Konuşma önerisi"'));
}

const youtubeViews = JSON.parse(await readOutput('youtube-views.json'));
assert.ok(Number.isSafeInteger(youtubeViews.views) && youtubeViews.views >= 0);
assert.ok(Number.isFinite(Date.parse(youtubeViews.updatedAt)));
const about = await readPage('/about/');
assert.ok(about.includes(new Intl.NumberFormat('en-US').format(youtubeViews.views)));
assert.ok(about.includes('Cumulative YouTube views'));
assert.match(about, /id="values".*id="impact".*id="timeline"/s);
assert.match(await readPage('/programs/'), /What to share in your application/);
assert.match(await readPage('/'), /href="#latest"/);
const turkishAbout = await readPage('/tr/about/');
assert.match(turkishAbout, /<html lang="tr">/);
assert.match(turkishAbout, /id="mission".*id="vision".*id="timeline"/s);

const robots = await readOutput('robots.txt');
for (const sitemapName of ['sitemap.xml', 'video-sitemap.xml']) {
  assert.ok(robots.includes(`Sitemap: ${origin}/${sitemapName}`));
}

assert.ok(canonicalPaths.has('/tr/'));
assert.match(await readPage('/tr/'), /<html lang="tr">/);
assert.match(await readPage('/siber-guvenlige-baslangic/'), /<html lang="tr">/);
assert.match(await readPage('/contact/'), /id="guest"/);
assert.match(await readPage('/contact/'), /id="application-data"/);
assert.match(await readPage('/topluluk/'), /hreflang="en" href="https:\/\/gallipoli\.xyz\/community\/"/);
const firstThumbnail = await sharp(await readFile(new URL('assets/thumbnails/blue-team-beginners-guide-320.webp', dist))).metadata();
assert.deepEqual([firstThumbnail.format, firstThumbnail.width, firstThumbnail.height], ['webp', 320, 180]);

const llmIndex = await readOutput('llms.txt');
assert.match(llmIndex, /^# Gallipoli\n\n> Gallipoli/);
const llmLinks = [...llmIndex.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, link]) => new URL(link));
for (const url of llmLinks.filter((url) => url.origin === origin)) {
  if (canonicalPaths.has(url.pathname)) continue;
  assert.ok(['/sitemap.xml', '/feed.xml'].includes(url.pathname), `Non-canonical ${url.href} in llms.txt`);
  await access(new URL(url.pathname.slice(1), dist));
}

const beginnerGuidePath = '/getting-started-in-cybersecurity/';
assert.ok(canonicalPaths.has(beginnerGuidePath), 'Beginner guide is missing from the sitemap');
assert.ok(llmLinks.some((url) => url.pathname === beginnerGuidePath), 'Beginner guide is missing from llms.txt');
const legacyGuide = await readPage('/siber-guvenlige-baslangic/');
for (const id of ['guide-contents', 'study-plan-title', 'ag-ve-web-title', 'soc-laboratuvari-title', 'capstone-title', 'global-courses-title']) {
  assert.ok(legacyGuide.includes(`id="${id}"`), `Missing legacy guide anchor: ${id}`);
}
const beginnerGuideHtml = await readPage(beginnerGuidePath);
assert.match(beginnerGuideHtml, /<html lang="en">/);
assert.match(beginnerGuideHtml, /href="https:\/\/www\.youtube\.com\/watch\?v=/);
assert.match(beginnerGuideHtml, /href="https:\/\/www\.nist\.gov\/publications\/nist-cybersecurity-framework-csf-20"/);
for (const [, anchor] of beginnerGuideHtml.matchAll(/href="#([^"]+)"/g)) {
  assert.ok(beginnerGuideHtml.includes(`id="${anchor}"`), `Missing beginner guide anchor: ${anchor}`);
}
const guideSchema = beginnerGuideHtml.match(/<script id="page-structured-data" type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
const guideResources = JSON.parse(guideSchema)['@graph'].find((node) => node['@type'] === 'ItemList').itemListElement;
assert.ok(guideResources.length > 10, 'Expected an expanded selection of Gallipoli articles');
for (const resource of guideResources) {
  const url = new URL(resource.url);
  assert.equal(url.origin, origin);
  assert.ok(canonicalPaths.has(url.pathname));
  assert.ok(beginnerGuideHtml.includes(`href="${url.pathname}"`));
  assert.ok((await readPage(url.pathname)).includes(`href="${beginnerGuidePath}#`));
}
for (const hub of ['/blog/', '/programs/']) {
  assert.ok((await readPage(hub)).includes(`href="${beginnerGuidePath}"`));
}

const turkishBlog = await readPage('/tr/blog/');
assert.match(turkishBlog, /<html lang="tr">/);
assert.ok(turkishBlog.includes('hreflang="en" href="https://gallipoli.xyz/blog/"'));
const feed = await readOutput('feed.xml');
assert.match(await readPage('/blog/'), /rel="alternate" type="application\/rss\+xml" [^>]+href="\/feed.xml"/);
assert.match(feed, /<rss version="2.0"/);
const articleLinks = [...feed.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(([, link]) => new URL(link));
assert.ok(articleLinks.length > 0 && articleLinks.length <= 30, 'Invalid number of RSS items');
assert.equal(new Set(articleLinks.map((url) => url.href)).size, articleLinks.length, 'Duplicate RSS items');
for (const url of articleLinks) {
  assert.equal(url.origin, origin);
  assert.match(url.pathname, /^\/blog\/[^/]+\/$/);
  assert.ok(canonicalPaths.has(url.pathname), `RSS item missing from sitemap: ${url.pathname}`);
}

const securityTxt = await readOutput('.well-known/security.txt');
const securityField = (name) => [...securityTxt.matchAll(new RegExp(`^${name}: (.+)$`, 'gm'))].map((match) => match[1]);
assert.deepEqual(securityField('Contact'), ['mailto:contact@gallipoli.xyz'], 'security.txt needs exactly one contact');
assert.equal(securityField('Expires').length, 1, 'security.txt needs exactly one Expires field');
const securityExpires = Date.parse(securityField('Expires')[0]);
assert.ok(securityExpires > Date.now() + 30 * 86_400_000 && securityExpires < Date.now() + 365 * 86_400_000, 'security.txt must expire between one month and one year from now');
assert.deepEqual(securityField('Canonical'), ['https://gallipoli.xyz/.well-known/security.txt']);
assert.deepEqual(securityField('Acknowledgments'), ['https://gallipoli.xyz/hall-of-fame/#security']);

const hallOfFame = { en: await readPage('/hall-of-fame/'), tr: await readPage('/tr/hall-of-fame/') };
assert.match(hallOfFame.en, /<h1[^>]*>Hall of Fame<\/h1>/);
assert.match(hallOfFame.tr, /<h1[^>]*>Onur Listesi<\/h1>/);
assert.match(hallOfFame.tr, /<html lang="tr">/);
for (const [language, html] of Object.entries(hallOfFame)) {
  assert.ok(canonicalPaths.has(language === 'tr' ? '/tr/hall-of-fame/' : '/hall-of-fame/'), `Hall of Fame (${language}) must appear in the sitemap`);
  assert.match(html, /id="security"/, `Hall of Fame (${language}) needs the security section security.txt points to`);
  assert.match(html, /href="\/id\/[a-z]+\/"/, `Hall of Fame (${language}) must link core team members to their Gallipoli ID`);
  for (const host of ['k4yra', 'mgogebakan']) assert.ok(!html.includes(`href="/id/${host}/"`), `Hall of Fame (${language}) must not list ${host}, who hosts it`);
  assert.doesNotMatch(html, /×\d/, `Hall of Fame (${language}) names contribution types without counts`);
  assert.ok(html.includes('Ozan İsmail Çolhak'), `Hall of Fame (${language}) must list article authors`);
  assert.ok(!html.includes('>Simge Yiğit<'), `Hall of Fame (${language}) must merge core team members' bylines into their own card`);
}
const githubContributors = JSON.parse(await readOutput('github-contributors.json'));
assert.ok(githubContributors.contributors.length > 0, 'The contributor snapshot must not be empty');

console.log(`Validated ${sitemap.length} canonical pages, ${articleCount} complete article pages and ${videoSitemap.length} video pages. Checked both sitemaps, redirects, metadata and 404.`);
