import { useSiteLanguage } from '../hooks/useSiteLanguage';
import { turkishGuide, turkishGuideSections } from '../data/turkishGuide';
import { blogPaths } from '../data/blogCopy';
import { ArticleNext } from './ArticleNext';
import { blogs, formatArticleDate } from '../data/blogs';
import { beginnerGuide, beginnerSectionForArticle } from '../data/beginnerGuide';
import { isValidElement, useEffect, useState, type ComponentProps, type FC } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import { ScrollAnimation } from './ScrollAnimation';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-async-light';
import { Copy, Check } from 'lucide-react';
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark';
import { articleMarkdownOptions, articleUrlTransform, parseArticleMarkdown } from '../utils/articleMarkdown';

const isValidSlug = (slug: string) => /^[a-z0-9-]{1,100}$/.test(slug);

function MarkdownPre({ children }: ComponentProps<'pre'>) {
  if (isValidElement<{ className?: string; children?: string }>(children)) {
    const language = /(?:^|\s)language-([\w-]+)/.exec(children.props.className ?? '')?.[1];
    if (language && typeof children.props.children === 'string') {
      return <CodeBlock language={language} value={children.props.children.replace(/\n$/, '')} />;
    }
  }
  return <pre tabIndex={0} aria-label="Code example" className="max-w-full overflow-x-auto">{children}</pre>;
}

function CodeBlock({ language, value }: { language: string; value: string }) {
  const [copyStatus, setCopyStatus] = useState('');

  return (
    <div className="relative my-6 max-w-full overflow-x-auto rounded-lg border border-line bg-panel">
      <div className="rounded-t-lg border-b border-line bg-canvas px-3 py-3">
        <span className="text-sm text-ink" role="status">{copyStatus}</span>
        <button
          type="button"
          aria-label="Copy code"
          title="Copy"
          className="absolute right-0 top-0 m-1 rounded-md brand-action p-1"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setCopyStatus('Copied');
            } catch {
              setCopyStatus('Copy failed. Select the code to copy it manually.');
            }
          }}
        >
          {copyStatus === 'Copied' ? <Check className="mr-1 inline h-3 w-3" /> : <Copy className="mr-1 inline h-3 w-3" />}
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={oneDark}
        tabIndex={0}
        aria-label="Code example"
        customStyle={{ margin: 0, padding: '1rem' }}
        wrapLongLines
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}

const MarkdownHeaderCell: NonNullable<Components['th']> = ({ children, style }) => (
  <th style={style}>{children || <span className="sr-only">Column heading</span>}</th>
);

// Hash'e (#başlık-id) güvenli şekilde kaydırır
const scrollToHash = (hash: string, behavior: ScrollBehavior = 'smooth') => {
  if (!hash || hash === '#') return false;
  let id = hash.replace(/^#/, '');
  try {
    id = decodeURIComponent(id);
  } catch {
    // geçersiz encoding ise olduğu gibi kullan
  }
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior, block: 'start' });
  return true;
};

type ArticleResult = { slug: string; content?: string; headingId?: string; sourceTitle?: string; error?: string };

function readInitialArticle(slug: string | null): ArticleResult | null {
  const payload = document.getElementById('initial-article')?.textContent;
  if (!slug || !payload) return null;
  try {
    const article = JSON.parse(payload) as ArticleResult;
    return article.slug === slug && typeof article.content === 'string' ? article : null;
  } catch {
    return null;
  }
}

export const BlogDetails: FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const guideSection = beginnerSectionForArticle(slug);
  const { hash, state } = useLocation();
  const backSearch = typeof state?.blogSearch === 'string' ? state.blogSearch : '';
  const metadata = blogs.find((article) => article.slug === slug);
  const language = useSiteLanguage();
  const tr = language === 'tr';
  const backPath = blogPaths[language];
  const contentLanguage = metadata?.language ?? 'tr';
  const roadmap = tr ? turkishGuide : beginnerGuide;
  const roadmapHash = !tr || turkishGuideSections.some(({ id }) => id === guideSection) ? `#${guideSection}` : '';
  const safeSlug = slug && isValidSlug(slug) ? slug : null;
  const [result, setResult] = useState<ArticleResult | null>(() => readInitialArticle(safeSlug));
  const [zoom, setZoom] = useState<{ slug: string; src: string } | null>(null);
  const current = result?.slug === safeSlug ? result : null;
  const loading = !!safeSlug && !current;
  const error = !safeSlug ? 'Invalid article identifier.' : current?.error;
  const content = current?.content;
  const heading = current?.sourceTitle ?? safeSlug?.replace(/-/g, ' ') ?? (tr ? 'Makaleyi bulamadık' : 'Article not found');

  useEffect(() => {
    if (!safeSlug) return;
    const initialArticle = readInitialArticle(safeSlug);
    if (initialArticle) {
      setResult(initialArticle);
      return;
    }
    const controller = new AbortController();
    async function fetchBlog(slug: string) {
      try {
        const response = await fetch(`/blogs/${encodeURIComponent(slug)}.md`, {
          credentials: 'same-origin',
          headers: { Accept: 'text/markdown, text/plain; q=0.9' },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Failed to load (${response.status})`);
        const article = parseArticleMarkdown(await response.text());
        if (!controller.signal.aborted) setResult({ slug, ...article });
      } catch {
        if (!controller.signal.aborted) {
          setResult({ slug, error: 'The requested article could not be loaded.' });
        }
      }
    }
    void fetchBlog(safeSlug);
    return () => controller.abort();
  }, [safeSlug]);

  useEffect(() => {
    if (content && hash) scrollToHash(hash, 'auto');
  }, [content, hash]);

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-canvas text-ink pt-28 pb-20 px-3 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: '0 0 200px 100px rgba(14, 116, 144, 0.3), 0 0 400px 200px rgba(14, 116, 144, 0.15)', filter: 'blur(80px)', zIndex: 0 }} />

      <div className="container mx-auto max-w-7xl relative z-10">
        <ScrollAnimation direction="up" delay={0.1}>
          <h1 id={current?.headingId} lang={metadata ? contentLanguage : language} className="scroll-mt-24 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-center mb-4 leading-tight tracking-wide ">
            <span className="text-ink">
              {heading}
            </span>
          </h1>
        </ScrollAnimation>

        {metadata && <p className="mb-6 text-center text-sm text-muted">
          {metadata.author}{metadata.publishedAt ? ` · ${formatArticleDate(metadata.publishedAt, language)}` : ''}
        </p>}

        {/* Makale çok uzun olduğu için ScrollAnimation ile sarmalanmıyor:
            görünürlük gözlemcisi tetiklenmeyip içeriği görünmez bırakabiliyor (özellikle yeni sekmede açılınca) */}
        <div>
          <article lang={contentLanguage} className="prose prose-invert prose-a:text-brand mx-auto w-full max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-panel border border-line rounded-xl sm:rounded-3xl px-2 sm:px-4 md:px-6 lg:px-10 py-4 sm:py-8 md:py-12 shadow-xl prose-p:max-w-none prose-headings:max-w-none prose-headings:scroll-mt-24 prose-code:before:content-none prose-code:after:content-none" style={{ lineHeight: '1.9', fontFamily: "'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", wordBreak: 'break-word', boxShadow: '0 8px 32px 0 rgba(14, 116, 144, 0.5)', color: '#e2e8f0', transition: 'all 0.3s ease', fontSize: '1.15rem', backdropFilter: 'none' }}>
            {loading && (<p role="status" className="text-center font-mono text-brand" lang={language}>{tr ? "Makale yükleniyor…" : "Loading the article…"}</p>)}
            {error && (<p role="alert" className="text-center font-mono text-red-300" lang={language}>{tr ? "Makaleyi açamadık." : error}</p>)}
            {!loading && !error && (
              <ReactMarkdown
                {...articleMarkdownOptions(current?.headingId)}
                urlTransform={articleUrlTransform(safeSlug ?? '')}
                components={{
                  th: MarkdownHeaderCell,
                  input: ({ type, checked, disabled }) => (
                    <input type={type} checked={checked} disabled={disabled} aria-label={checked ? 'Completed task' : 'Incomplete task'} readOnly />
                  ),
                  a: ({ href, children, title }) => {
                    const className = 'text-brand underline underline-offset-2 hover:text-ink';
                    if (!href) return <span>{children}</span>;
                    if (href.startsWith('#')) {
                      return <Link to={href} title={title} className={className}>{children}</Link>;
                    }
                    return <a href={href} title={title} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
                  },
                  table: ({ children }) => (
                    <div tabIndex={0} role="group" aria-label="Scrollable table" className="my-6 w-full overflow-x-auto rounded-lg [&_th]:whitespace-nowrap">
                      <table className="my-0 w-full" style={{ wordBreak: 'normal', overflowWrap: 'normal' }}>{children}</table>
                    </div>
                  ),
                  pre: MarkdownPre,
                  img: ({ src, alt, title }) => {
                    if (!src || !safeSlug) return null;
                    const isZoomed = zoom?.slug === safeSlug && zoom.src === src;
                    return (
                      <button
                        type="button"
                        aria-label={alt ? `Zoom image: ${alt}` : 'Zoom image'}
                        aria-pressed={isZoomed}
                        onClick={() => setZoom(isZoomed ? null : { slug: safeSlug, src })}
                        className={`my-4 inline-block max-w-full align-middle transition-transform ${isZoomed ? 'relative z-10 scale-150' : ''}`}
                      >
                        <img src={src} alt={alt ?? ''} title={title} className="m-0 h-auto max-w-full rounded-md shadow-md" loading="lazy" decoding="async" />
                      </button>
                    );
                  },
                }}
              >
                {content}
              </ReactMarkdown>
            )}
          </article>
        </div>

        {metadata && !error && !loading && <ArticleNext article={metadata} language={language} />}
        {guideSection && (
          <p className="mt-8 text-center">
            <Link to={`${roadmap.path}${roadmapHash}`} hrefLang={language} className="underline">
              {tr ? "Rehbere dön" : "Back to the learning roadmap"}
            </Link>
          </p>
        )}
        <ScrollAnimation direction="up" delay={0.3}>
          <div className="mt-8 sm:mt-12 md:mt-16 text-center">
            <Link to={{ pathname: backPath, search: backSearch }} state={state?.blogSearch !== undefined ? { restoreBlogScroll: true } : undefined} className="inline-block mt-6 px-8 py-3 border-2 border-control rounded-lg font-mono text-lg hover:bg-sky-500/20 hover:border-white hover:text-ink transition duration-300 cursor-pointer">{backPath === blogPaths.tr ? '← Makalelere dön' : '← Back to articles'}</Link>
          </div>
        </ScrollAnimation>
      </div>
    </main>
  );
};

export default BlogDetails;
