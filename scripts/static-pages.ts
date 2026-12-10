import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { getPageMeta, pages, siteOrigin } from '../src/data/pages';

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export function staticPages(): Plugin {
  return {
    name: 'gallipoli-static-pages',
    configurePreviewServer(server) {
      // Vite's MPA preview only resolves directory indexes with a trailing slash.
      server.middlewares.use((request, _response, next) => {
        const url = new URL(request.url ?? '/', siteOrigin);
        const path = url.pathname.replace(/\/+$/, '') || '/';
        if (Object.prototype.hasOwnProperty.call(pages, path)) {
          request.url = `${path === '/' ? '' : path}/index.html${url.search}`;
        }
        next();
      });

      return () => {
        server.middlewares.use(async (request, response, next) => {
          if (!request.headers.accept?.includes('text/html') || /\.[^/]+(?:\?|$)/.test(request.url ?? '')) {
            next();
            return;
          }
          try {
            const errorPage = resolve(server.config.root, server.config.build.outDir, '404.html');
            const html = await readFile(errorPage, 'utf8');
            response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
            response.end(request.method === 'HEAD' ? undefined : html);
          } catch {
            next();
          }
        });
      };
    },
    async writeBundle({ dir }, bundle) {
      const out = resolve(dir ?? 'dist');
      const template = await readFile(resolve(out, 'index.html'), 'utf8');
      const paths = Object.keys(pages);
      const articleChunk = Object.values(bundle).find((entry) =>
        entry.type === 'chunk' && entry.facadeModuleId?.endsWith('/src/components/BlogDetails.tsx')
      );

      await Promise.all([...paths, '/404.html'].map(async (path) => {
        const page = getPageMeta(path);
        const title = escapeHtml(page.title);
        const description = escapeHtml(page.description);
        const image = escapeHtml(page.image);
        const canonical = page.canonical && escapeHtml(page.canonical);
        const metadata = [
          `<meta property="og:title" content="${title}">`,
          `<meta property="og:description" content="${description}">`,
          `<meta property="og:image" content="${image}">`,
          `<meta property="og:type" content="${page.isArticle ? 'article' : 'website'}">`,
          '<meta name="twitter:card" content="summary_large_image">',
          ...(path === '/' ? ['<link rel="preload" as="image" fetchpriority="high" href="/assets/scene-poster.webp">'] : []),
          ...(page.isArticle ? [
            `<link rel="preload" as="fetch" href="/blogs/${encodeURIComponent(path.slice('/blog/'.length))}.md" crossorigin>`,
            ...(articleChunk ? [`<link rel="modulepreload" href="/${escapeHtml(articleChunk.fileName)}" crossorigin>`] : []),
          ] : []),
          ...(canonical ? [
            `<link rel="canonical" href="${canonical}">`,
            `<meta property="og:url" content="${canonical}">`,
          ] : ['<meta name="robots" content="noindex">']),
        ].join('\n  ');
        const fallback = `<main id="main-content"><h1>${title}</h1><p>${description}</p><nav aria-label="Explore Gallipoli"><a href="/">Home</a> · <a href="/blog">Blog</a> · <a href="/events">Events</a></nav></main>`;
        const html = template
          .replace(/<html lang="[^"]+">/, `<html lang="${page.language}">`)
          .replace(/<title>[^<]+<\/title>/, () => `<title>${title}</title>`)
          .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => `<meta name="description" content="${description}">\n  ${metadata}`)
          .replace('<div id="root"></div>', () => `<div id="root">${fallback}</div>`);
        const filename = path === '/404.html' ? '404.html' : `.${path.replace(/\/$/, '')}/index.html`;
        const target = resolve(out, filename);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, html);
      }));

      const urls = paths.filter((path) => !pages[path].canonicalPath)
        .map((path) => `  <url><loc>${escapeHtml(new URL(path, siteOrigin).href)}</loc></url>`)
        .join('\n');
      await Promise.all([
        writeFile(resolve(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`),
        writeFile(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\n`),
      ]);
    },
  };
}
