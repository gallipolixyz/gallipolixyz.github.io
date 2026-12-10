import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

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

  const image = html.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert.ok(image, `Missing share image for ${pathname}`);
  const imageUrl = new URL(image);
  assert.equal(imageUrl.protocol, 'https:', `Insecure share image for ${pathname}`);
  if (imageUrl.origin === origin) await access(new URL(imageUrl.pathname.slice(1), dist));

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
  }
  if (/^\/(blog|events)\/[^/]+\/$/.test(pathname)) {
    assert.ok(graph.some((node) => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3));
    assert.match(html, /aria-label="Breadcrumb"/);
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

const profiles = { en: '/about/', tr: '/tr/' };
for (const [language, path] of Object.entries(profiles)) {
  const html = await readPage(path);
  assert.ok(html.includes(`<html lang="${language}">`), `Wrong profile language for ${path}`);
  for (const [alternateLanguage, alternatePath] of Object.entries(profiles)) {
    assert.ok(html.includes(`<link rel="alternate" hreflang="${alternateLanguage}" href="${origin}${alternatePath}">`));
  }
}

const feed = await readOutput('feed.xml');
assert.match(feed, /<rss version="2\.0"/);
const feedItems = [...feed.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map(([, url]) => new URL(url));
assert.ok(feedItems.length > 0);
assert.equal(new Set(feedItems.map((url) => url.href)).size, feedItems.length);
for (const url of feedItems) {
  assert.equal(url.origin, origin);
  assert.ok(canonicalPaths.has(url.pathname) && /^\/blog\/[^/]+\/$/.test(url.pathname));
}
assert.match(await readPage('/blog/'), /rel="alternate" type="application\/rss\+xml"[^>]+href="\/feed.xml"/);
assert.ok((await readOutput('llms.txt')).includes(`${origin}/sitemap.xml`));

const robots = await readOutput('robots.txt');
for (const sitemapName of ['sitemap.xml', 'video-sitemap.xml']) {
  assert.ok(robots.includes(`Sitemap: ${origin}/${sitemapName}`));
}

console.log(`Validated ${sitemap.length} canonical pages, ${articleCount} complete article pages and ${videoSitemap.length} video pages. Checked both sitemaps, redirects, metadata and 404.`);
