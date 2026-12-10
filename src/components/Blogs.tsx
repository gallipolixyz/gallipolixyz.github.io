import { blogCopy, blogPaths } from '../data/blogCopy';
import { turkishGuide } from '../data/turkishGuide';
import React, { useEffect } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, ArrowRight } from 'lucide-react';

import { articlePath } from '../data/routes';
import { beginnerGuide } from '../data/beginnerGuide';
import { articleThumbnail } from '../data/shareImages';
import { blogs, formatArticleDate } from '../data/blogs';
import { normalizeSearch } from '../utils/search';

const topics = [
  { id: 'soc', tags: ['soc', 'blue-team', 'siem', 'wazuh', 'incident-response'] },
  { id: 'web', tags: ['web', 'web-security', 'appsec', 'owasp', 'api-security'] },
  { id: 'dfir', tags: ['dfir', 'forensics', 'digital-forensics', 'adli-bilisim'] },
  { id: 'intelligence', tags: ['cti', 'threat-intel', 'threat-intelligence', 'osint'] },
  { id: 'ai', tags: ['ai', 'llm', 'ai-security', 'agentic-security'] },
];

let previousVisit: { path: string; query: string; top: number } | undefined;

export const BlogList: React.FC<{ locale?: 'tr' | 'en' }> = ({ locale = 'en' }) => {
  const copy = blogCopy[locale];
  const path = blogPaths[locale];
  const guide = locale === 'tr' ? turkishGuide : beginnerGuide;
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const visit = previousVisit;
    if (!visit || path !== visit.path || params.toString() !== visit.query || (navigationType !== 'POP' && !state?.restoreBlogScroll)) return;
    const frame = requestAnimationFrame(() => window.scrollTo({ top: visit.top, behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, [navigationType, params, path, state]);
  const searchTerm = params.get('q') ?? '';
  const selectedAuthor = params.get('author') ?? 'All Authors';
  const selectedTag = params.get('tag') ?? 'All Tags';
  const language = params.get('lang') ?? '';
  const topic = params.get('topic') ?? '';
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && value !== 'All Authors' && value !== 'All Tags') next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: key === 'q', preventScrollReset: true });
  };

  const authors = ['All Authors', ...Array.from(new Set(blogs.map((b) => b.author)))];
  const tags = ['All Tags', ...Array.from(new Set(blogs.flatMap((b) => b.tags || [])))];

  const query = normalizeSearch(searchTerm);
  const topicTags = topics.find(({ id }) => id === topic)?.tags;
  const filteredBlogs = blogs.filter((blog) => {
    const matchesSearch = normalizeSearch([blog.title, blog.excerpt, blog.author, ...blog.tags].join('\n')).includes(query);

    const matchesAuthor =
      selectedAuthor === 'All Authors' || blog.author === selectedAuthor;

    const matchesTag =
      selectedTag === 'All Tags' || (blog.tags && blog.tags.includes(selectedTag));

    const matchesTopic = !topicTags || blog.tags.some((tag) => topicTags.includes(normalizeSearch(tag)));
    return matchesTopic && matchesSearch && matchesAuthor && matchesTag && (!language || (blog.language ?? 'tr') === language);
  });

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-canvas text-ink pt-28 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <motion.header className="page-masthead mb-8" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{copy.title}</h1>
          <p className="mx-auto mb-5 max-w-2xl font-mono text-base leading-relaxed text-muted sm:text-lg">
            {copy.intro}
          </p>
          <p>
            <Link to={guide.path} data-track="guide_start" data-placement="blog_index" className="group inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-4 py-2 font-mono text-emerald-400 transition-colors hover:border-emerald-300 hover:bg-emerald-400/20 hover:text-emerald-300">
              {copy.guide}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </p>
        </motion.header>

        {/* Arama Çubuğu ve Filtreler */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
          <div className="max-w-4xl mx-auto mb-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="relative md:col-span-4">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-brand">
                <Search size={18} />
              </span>
              <input
                type="search"
                aria-label={copy.search}
                placeholder={copy.placeholder}
                value={searchTerm}
                onChange={(e) => update('q', e.target.value)}
                className="w-full bg-panel border border-control text-ink placeholder-muted rounded-lg pl-11 pr-4 py-2.5 focus:border-brand transition-colors font-mono text-sm"
              />
            </div>

            <div className="relative md:col-span-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-brand">
                <Filter size={15} />
              </span>
              <select
                aria-label={copy.tag}
                value={selectedTag}
                onChange={(e) => update('tag', e.target.value)}
                className="w-full bg-canvas border border-control text-brand rounded-lg pl-9 pr-6 py-2.5 focus:border-brand transition-colors font-mono text-xs appearance-none cursor-pointer truncate"
              >
                {tags.map((tag, index) => (
                  <option key={index} value={tag} className="bg-canvas text-ink">
                    {tag === 'All Tags' ? copy.allTags : `#${tag}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative md:col-span-3">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-brand">
                <Filter size={15} />
              </span>
              <select
                aria-label={copy.author}
                value={selectedAuthor}
                onChange={(e) => update('author', e.target.value)}
                className="w-full bg-canvas border border-control text-brand rounded-lg pl-9 pr-6 py-2.5 focus:border-brand transition-colors font-mono text-xs appearance-none cursor-pointer truncate"
              >
                {authors.map((author, index) => (
                  <option key={index} value={author} className="bg-canvas text-ink">
                    {author === "All Authors" ? copy.allAuthors : author}
                  </option>
                ))}
              </select>
            </div>
            <select aria-label={copy.language} value={language} onChange={(e) => update('lang', e.target.value)}
              className="md:col-span-2 w-full bg-canvas text-ink border border-control rounded-lg p-2.5 font-mono text-xs">
              <option value="">{copy.allLanguages}</option>
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
            </select>
          </div>
          <fieldset className="mb-5 flex flex-wrap gap-2">
            <legend className="mb-2 text-sm text-muted">{copy.topics}</legend>
            {[{ id: '', label: copy.allTopics }, ...topics.map((item, index) => ({ ...item, label: copy.topicLabels[index] }))].map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={topic === id} onClick={() => update('topic', id)}
                className="rounded-full border border-control px-3 py-1.5 text-sm text-muted hover:text-ink aria-pressed:bg-brand aria-pressed:text-canvas">
                {label}
              </button>
            ))}
          </fieldset>
          <div className="flex flex-wrap justify-between gap-2 mb-7 text-sm text-muted">
            <p role="status">{copy.results(filteredBlogs.length)}</p>
            {params.size > 0 && <button className="text-brand underline" onClick={() => setParams({})}>{copy.clear}</button>}
          </div>
        </motion.div>

        {/* Blog Kartları Listesi */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch"
          initial="hidden"
          animate="show"
        >
          {filteredBlogs.length > 0 ? (
            filteredBlogs.map((blog, index) => (
              <div
                key={blog.slug}
                className="h-full flex"
              >
                <Link
                  to={articlePath(blog.slug)}
                  state={{ blogSearch: params.toString(), blogPath: path }}
                  onClick={() => { previousVisit = { path, query: params.toString(), top: window.scrollY }; }}
                  className="group w-full flex flex-col justify-between bg-panel border border-line rounded-lg overflow-hidden hover:bg-ink/5 hover:border-control transition-all duration-300 cursor-pointer"
                  style={{ textDecoration: 'none' }}
                >
                  {/* Blog Görseli (Kapsayıcı sabit yükseklikte ve object-cover ile taşma engellendi) */}
                  <div className="relative w-full h-52 overflow-hidden border-b border-line bg-black/40">
                    <img
                      src={import.meta.env.DEV ? blog.image : articleThumbnail(blog.slug, blog.image, 640) ?? blog.image}
                      srcSet={import.meta.env.DEV || !articleThumbnail(blog.slug, blog.image, 320) ? undefined : `${articleThumbnail(blog.slug, blog.image, 320)} 320w, ${articleThumbnail(blog.slug, blog.image, 640)} 640w`}
                      sizes="(min-width: 1024px) 480px, (min-width: 768px) 46vw, 95vw"
                      loading={index < 2 ? 'eager' : 'lazy'}
                      decoding="async"
                      width={640}
                      height={360}
                      alt=""
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-col flex-grow justify-between p-6">
                    <div>
                      <p className="mb-2 text-xs text-muted">{blog.language === 'en' ? 'English' : 'Türkçe'}{blog.publishedAt ? ` · ${formatArticleDate(blog.publishedAt, locale)}` : ''}</p>
                      <h2 lang={blog.language ?? 'tr'} className="text-2xl font-bold mb-3 text-ink group-hover:text-brand transition-colors leading-snug">{blog.title}</h2>
                      <p lang={blog.language ?? "tr"} className="text-zinc-400 font-mono text-sm mb-6 leading-relaxed">{blog.excerpt}</p>
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                      {blog.tags && blog.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {blog.tags.map((tag, tIndex) => (
                            <span
                              key={tIndex}
                              className="text-xs font-mono px-2.5 py-1 rounded border border-zinc-700 text-zinc-300 bg-zinc-900"
                            >
                              <span className="text-brand">#</span>{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-line">
                        <p className="text-xs text-muted font-mono">{blog.author}</p>
                        <span className="inline-flex items-center text-brand font-mono text-xs hover:text-ink transition">
                          {copy.read}
                          <motion.span whileHover={{ x: 5 }} className="ml-1">
                            →
                          </motion.span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 text-muted font-mono text-lg">
              {copy.empty}
            </div>
          )}
        </motion.div>

        <motion.section className="text-center mt-24" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
          <h2 className="text-3xl md:text-4xl font-bold mb-6">{copy.contribution}</h2>
          <p className="font-mono text-zinc-300 mb-8 max-w-2xl mx-auto">
            {copy.pitch}
          </p>
          <a
            href={copy.contributePath}
            data-track="contribution_start" data-placement="blog_index"
            className="click-ripple interactive-hover group inline-flex items-center px-8 py-4 bg-brand/10 border-2 border-line rounded-lg font-mono text-lg text-brand hover:bg-ink/10 hover:border-white hover:text-ink transition-all duration-300"
          >
            {copy.contribute}
            <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
          </a>
        </motion.section>

      </div>
    </main>
  );
};

export default BlogList;
