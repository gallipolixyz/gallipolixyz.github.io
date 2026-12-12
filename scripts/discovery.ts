import { beginnerGuide } from '../src/data/beginnerGuide';
import { contactEmail } from '../src/data/career';
import { blogs } from '../src/data/blogs';
import { communityDescription, communityGuide, communityName, getStarterArticles } from '../src/data/community';
import { articlePath, blogFeedPath, hallOfFamePaths, siteOrigin } from '../src/data/routes';
import { escapeHtml } from './html';

const communityLinks = [
  [beginnerGuide.title, beginnerGuide.path, beginnerGuide.description],
  ['About Gallipoli', '/about/', 'English community profile and mission.'],
  ...communityGuide.en.map(({ label, path, text }) => [label, path, text]),
  ['Team and mentors', '/teams/', 'The people behind the community.'],
  ['Hall of Fame', hallOfFamePaths.en, 'Everyone who has contributed articles, talks, code, mentoring or volunteer work, by first contribution.'],
  ['Contact and official profiles', '/contact/', 'Community email and links to the official Gallipoli profiles.'],
];

export const securityTxtPath = '/.well-known/security.txt';

/**
 * RFC 9116 contact file. The site is rebuilt every two hours, so Expires stays about
 * 90 days ahead; if deploys stop, the file expires and tells researchers it may be stale.
 */
export function renderSecurityTxt(now = new Date()) {
  const expires = new Date(now.getTime() + 90 * 86_400_000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  return [
    `Contact: mailto:${contactEmail}`,
    `Expires: ${expires}`,
    'Preferred-Languages: tr, en',
    `Canonical: ${siteOrigin}${securityTxtPath}`,
    `Acknowledgments: ${siteOrigin}${hallOfFamePaths.en}#security`,
    '',
  ].join('\n');
}

export function renderLlmIndex() {
  const entries = communityLinks.map(([label, path, description]) =>
    `- [${label}](${new URL(path, siteOrigin).href}): ${description}`
  );

  return [
    `# ${communityName}`,
    '',
    `> ${communityDescription.en}`,
    '',
    '## Community and resources',
    '',
    ...entries,
    '',
    '## Starter articles',
    '',
    ...getStarterArticles('en').map(({ title, path, language, description }) =>
      `- [${title}](${new URL(path, siteOrigin).href}): [${language}] ${description}`
    ),
    '',
    '## Optional',
    '',
    `- [XML sitemap](${siteOrigin}/sitemap.xml): All canonical public pages.`,
    `- [RSS feed](${siteOrigin}${blogFeedPath}): Latest blog entries.`,
    '',
  ].join('\n');
}

export function renderBlogFeed() {
  const blogUrl = `${siteOrigin}/blog/`;
  const feedUrl = `${siteOrigin}${blogFeedPath}`;
  const items = blogs.slice(0, 30).map((article) => {
    const url = `${siteOrigin}${articlePath(article.slug)}`;

    return [
      '  <item>',
      `    <title>${escapeHtml(article.title)}</title>`,
      `    <link>${escapeHtml(url)}</link>`,
      `    <guid isPermaLink="true">${escapeHtml(url)}</guid>`,
      `    <description>${escapeHtml(article.excerpt)}</description>`,
      ...(article.publishedAt ? [`    <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>`] : []),
      `    <dc:creator>${escapeHtml(article.author)}</dc:creator>`,
      `    <dc:language>${article.language ?? 'tr'}</dc:language>`,
      ...article.tags.map((tag) => `    <category>${escapeHtml(tag)}</category>`),
      '  </item>',
    ].join('\n');
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">',
    '<channel>',
    `  <title>${communityName} Cybersecurity Blog</title>`,
    `  <link>${blogUrl}</link>`,
    '  <description>Cybersecurity articles in Turkish and English from the Gallipoli community.</description>',
    `  <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>`,
    ...items,
    '</channel>',
    '</rss>',
    '',
  ].join('\n');
}
