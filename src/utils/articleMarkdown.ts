import { slug as headingSlug } from 'github-slugger';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import { defaultUrlTransform, type Options } from 'react-markdown';
import { pagePath, siteOrigin } from '../data/routes';
import { articleHeadings } from './articleHeadings';

export function articleMarkdownOptions(headingId?: string): Pick<Options, 'remarkPlugins' | 'rehypePlugins'> {
  return {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [[rehypeSanitize, {
      ...defaultSchema,
      attributes: {
        ...defaultSchema.attributes,
        code: [...(defaultSchema.attributes?.code ?? []), ['className']],
      },
    }], rehypeSlug, [articleHeadings, { reservedId: headingId }]],
  };
}

export function parseArticleMarkdown(source: string) {
  const markdown = source.replace(/\r\n/g, '\n').trimStart();
  const body = markdown.replace(/^---\n[\s\S]+?\n---(?:\n|$)/, '').trimStart();
  const firstHeading = body.match(/^# ([^\n]+)(?:\n|$)/);
  return {
    content: firstHeading ? body.slice(firstHeading[0].length) : body,
    sourceTitle: firstHeading?.[1].trim(),
    headingId: firstHeading ? headingSlug(firstHeading[1].trim()) : undefined,
  };
}

export function articleUrlTransform(slug: string): NonNullable<Options['urlTransform']> {
  const base = new URL(`/blog/${encodeURIComponent(slug)}`, siteOrigin);
  return (value, key) => {
    const safe = defaultUrlTransform(value);
    if (!safe || (key !== 'href' && key !== 'src')) return safe || undefined;
    if (safe.startsWith('#')) return key === 'href' ? safe : undefined;

    try {
      const url = new URL(safe, base);
      if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined;
      if (url.origin !== siteOrigin) return url.href;
      const path = key === 'href' && /^\/(?:blog|events)(?:\/[^/.]+)?\/?$/.test(url.pathname)
        ? pagePath(url.pathname)
        : url.pathname;
      return path + url.search + url.hash;
    } catch {
      return undefined;
    }
  };
}
