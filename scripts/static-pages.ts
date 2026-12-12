import { contactEmail } from '../src/data/career';
import { cyberWatchArchivePath, cyberWatchDataPath, type CyberWatchData } from '../src/data/cyberWatch';
import securityNews from '../src/data/security-news.json';
import youtubeReleases from '../src/data/youtube-releases.json';
import githubContributors from '../src/data/github-contributors.json';
import { youtubeViews } from '../src/data/youtubeViews';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { getMetadataTags, getPageMeta, pages, languageAlternates } from '../src/data/pages';
import { blogFeedPath, pageKey, pagePath, siteOrigin } from '../src/data/routes';
import { getStructuredData, serializeStructuredData } from '../src/data/structuredData';
import { renderBlogFeed, renderLlmIndex, renderSecurityTxt, securityTxtPath } from './discovery';
import { writeArticleShareImages } from './share-images';
import { escapeHtml, preservePublicEmail } from './html';
import { readStaticArticle, renderStaticContent } from './static-content';
import { renderSitemap, renderVideoSitemap } from './sitemap';

async function getWatchSnapshots(root: string) {
  const snapshot = await readFile(resolve(root, 'src/data/cyber-watch.json'), 'utf8')
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code !== 'ENOENT') throw error;
      return readFile(resolve(root, 'src/data/cyber-watch-seed.json'), 'utf8');
    });
  const archive = JSON.parse(snapshot) as CyberWatchData;
  const cutoff = Date.parse(archive.publishedAt) - 48 * 3_600_000;
  const current = archive.events.filter((event) => Date.parse(event.updatedAt) >= cutoff);
  const attention = archive.events.filter((event) => event.confirmed).slice(0, 12);
  return { archive: snapshot, recent: { ...archive, events: [...new Set([...current, ...attention])].sort(
    (first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt),
  ) } };
}

export function staticPages(applicationEndpoint?: string): Plugin {
  return {
    name: 'gallipoli-static-pages',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url ?? '/', siteOrigin).pathname;
        if (path !== cyberWatchDataPath && path !== cyberWatchArchivePath) {
          next();
          return;
        }
        try {
          const snapshots = await getWatchSnapshots(server.config.root);
          response.setHeader('Content-Type', 'application/json; charset=utf-8');
          response.end(path === cyberWatchArchivePath ? snapshots.archive : JSON.stringify(snapshots.recent));
        } catch (error) {
          next(error);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((request, response, next) => {
        const url = new URL(request.url ?? '/', siteOrigin);
        const path = pageKey(url.pathname);
        if (!Object.prototype.hasOwnProperty.call(pages, path)) {
          next();
          return;
        }

        // Match the directory redirects used by GitHub Pages.
        const preferred = pagePath(path);
        if (url.pathname !== preferred && !url.pathname.endsWith('/index.html')) {
          response.writeHead(301, { Location: preferred + url.search });
          response.end();
          return;
        }
        request.url = `${preferred}index.html${url.search}`;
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
      await writeArticleShareImages(out);
      const { recent: cyberWatch, archive: cyberWatchArchive } = await getWatchSnapshots(process.cwd());
      const template = await readFile(resolve(out, 'index.html'), 'utf8');
      const paths = Object.keys(pages);
      const articleChunk = Object.values(bundle).find((entry) =>
        entry.type === 'chunk' && entry.facadeModuleId?.endsWith('/src/components/BlogDetails.tsx')
      );

      await Promise.all([...paths, '/404.html'].map(async (path) => {
        const page = getPageMeta(path);
        const title = escapeHtml(page.title);
        const metadata = getMetadataTags(page).flatMap(({ attribute, key, value }) =>
          value ? [`<meta ${attribute}="${key}" content="${escapeHtml(value)}">`] : []
        );
        if (page.indexable) {
          metadata.push(`<link rel="alternate" type="application/rss+xml" title="Gallipoli Cybersecurity Blog" href="${blogFeedPath}">`);
        }
        for (const alternate of languageAlternates(path)) {
          metadata.push(`<link rel="alternate" hreflang="${alternate.language}" href="${escapeHtml(alternate.href)}">`);
        }
        if (page.canonical) metadata.push(`<link rel="canonical" href="${escapeHtml(page.canonical)}">`);
        if (page.redirectTo) metadata.push(`<meta http-equiv="refresh" content="0;url=${escapeHtml(page.redirectTo)}">`);
        if (path === '/' || path === '/tr') metadata.push('<link rel="preload" as="image" fetchpriority="high" href="/assets/scene-poster.webp">');
        if (page.kind === 'article') {
          if (articleChunk) metadata.push(`<link rel="modulepreload" href="/${escapeHtml(articleChunk.fileName)}" crossorigin>`);
        }
        const structuredData = getStructuredData(path);
        if (structuredData) metadata.push(`<script id="page-structured-data" type="application/ld+json">${serializeStructuredData(structuredData)}</script>`);
        const article = page.kind === 'article' ? await readStaticArticle(path, out) : undefined;
        const fallback = preservePublicEmail(renderStaticContent(path, article, applicationEndpoint, cyberWatch), contactEmail);
        const initialArticle = article
          ? `<script id="initial-article" type="application/json">${JSON.stringify(article).replace(/</g, '\\u003c')}</script>`
          : '';
        const html = template
          .replace(/<html lang="[^"]+">/, `<html lang="${page.language}">`)
          .replace(/<title>[^<]+<\/title>/, () => `<title>${title}</title>`)
          .replace(/<meta name="description" content="[^"]*"\s*\/?>/, () => metadata.join('\n  '))
          .replace('<div id="root"></div>', () => `<div id="root">${fallback}</div>${initialArticle}`);
        const filename = path === '/404.html' ? '404.html' : `.${path.replace(/\/$/, '')}/index.html`;
        const target = resolve(out, filename);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, html);
      }));

      await Promise.all([
        writeFile(resolve(out, cyberWatchDataPath.slice(1)), JSON.stringify(cyberWatch)),
        writeFile(resolve(out, cyberWatchArchivePath.slice(1)), cyberWatchArchive),
        readFile(resolve('src/data/cyber-watch-cache.json')).then((cache) =>
          writeFile(resolve(out, 'cyber-watch-cache.json'), cache)
        ).catch((error: NodeJS.ErrnoException) => { if (error.code !== 'ENOENT') throw error; }),
        writeFile(resolve(out, 'sitemap.xml'), renderSitemap(paths)),
        writeFile(resolve(out, 'security-news.json'), `${JSON.stringify(securityNews, null, 2)}\n`),
        writeFile(resolve(out, 'youtube-releases.json'), `${JSON.stringify(youtubeReleases, null, 2)}\n`),
        writeFile(resolve(out, 'github-contributors.json'), `${JSON.stringify(githubContributors, null, 2)}\n`),
        writeFile(resolve(out, 'youtube-views.json'), `${JSON.stringify(youtubeViews, null, 2)}\n`),
        writeFile(resolve(out, 'video-sitemap.xml'), renderVideoSitemap()),
        writeFile(resolve(out, 'llms.txt'), renderLlmIndex()),
        writeFile(resolve(out, blogFeedPath.slice(1)), renderBlogFeed()),
        mkdir(resolve(out, '.well-known'), { recursive: true })
          .then(() => writeFile(resolve(out, securityTxtPath.slice(1)), renderSecurityTxt())),
        writeFile(resolve(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteOrigin}/sitemap.xml\nSitemap: ${siteOrigin}/video-sitemap.xml\n`),
      ]);
    },
  };
}
