import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dist = new URL('../dist/', import.meta.url);
const origin = 'https://gallipoli.xyz';
const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));

assert.ok(pages.length > 0, 'The sitemap must contain pages');
assert.equal(new Set(pages.map((url) => url.href)).size, pages.length, 'Duplicate URL in sitemap');

await Promise.all(pages.map(async (url) => {
  assert.equal(url.origin, origin);
  const route = url.pathname.replace(/^\//, '');
  const index = new URL(route ? `${route}/index.html` : 'index.html', dist);
  const html = await readFile(index, 'utf8');

  assert.ok(html.includes(`<link rel="canonical" href="${url.href}">`), `Missing canonical for ${url.pathname}`);
  assert.match(html, /<html lang="(?:en|tr)">/, `Missing language for ${url.pathname}`);
  assert.match(html, /<meta property="og:title" content="[^"]+">/, `Missing share title for ${url.pathname}`);
  assert.doesNotMatch(html, /(?:src|href)="\/src\//, `Development asset in ${url.pathname}`);

  const image = html.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert.ok(image, `Missing share image for ${url.pathname}`);
  const imageUrl = new URL(image);
  if (imageUrl.origin === origin) {
    await access(fileURLToPath(new URL(imageUrl.pathname.slice(1), dist)));
  }

  if (route.startsWith('blog/')) {
    await access(new URL(`blogs/${route.slice(5)}.md`, dist));
  }
}));

for (const alias of ['career', 'timeline', 'social']) {
  await access(new URL(`${alias}/index.html`, dist));
}

const missingPage = await readFile(new URL('404.html', dist), 'utf8');
assert.match(missingPage, /name="robots" content="noindex"/);
assert.doesNotMatch(missingPage, /sessionStorage\.redirect|\/src\/main\.tsx/);

const robots = await readFile(new URL('robots.txt', dist), 'utf8');
assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
console.log(`Validated ${pages.length} published routes, their metadata and share images, sitemap, aliases and 404.`);
