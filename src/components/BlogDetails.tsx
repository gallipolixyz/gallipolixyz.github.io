import { isValidElement, useEffect, useState, type ComponentProps, type FC } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import { slug as headingSlug } from 'github-slugger';
import { ScrollAnimation } from './ScrollAnimation';
import SyntaxHighlighter from 'react-syntax-highlighter/dist/esm/prism-async-light';
import { Copy, Check } from 'lucide-react';
import { blogs } from '../data/blogs';
import { articleHeadings } from '../utils/articleHeadings';

const isValidSlug = (slug: string) => /^[a-z0-9-]{1,100}$/.test(slug);

function isHttpUrl(value?: string) {
  if (!value) return false;
  try {
    const { protocol } = new URL(value, window.location.href);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

const syntaxStyle = {
  'pre[class*="language-"]': { background: '#111827', color: '#e2e8f0' },
  'code[class*="language-"]': { color: '#e2e8f0' },
  comment: { color: '#aab4c3', fontStyle: 'italic' },
  prolog: { color: '#aab4c3' },
  cdata: { color: '#aab4c3' },
  keyword: { color: '#e9b5ff' },
  string: { color: '#bbf7d0' },
  number: { color: '#fde68a' },
  boolean: { color: '#fde68a' },
  function: { color: '#a5f3fc' },
  property: { color: '#bfdbfe' },
  operator: { color: '#bfdbfe' },
  deleted: { color: '#fda4af' },
  inserted: { color: '#bbf7d0' },
};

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
    <div className="relative my-6 max-w-full overflow-x-auto rounded-lg border border-cyan-900/40 bg-[#181c24]">
      <div className="flex items-center justify-end gap-3 border-b border-cyan-900/20 px-3 py-2">
        <span className="text-sm text-white" role="status">{copyStatus}</span>
        <button
          type="button"
          className="rounded border border-cyan-300 px-2 py-1 text-sm text-white hover:bg-cyan-900"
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
          Copy code
        </button>
      </div>
      <SyntaxHighlighter
        language={language}
        style={syntaxStyle}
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

const sanitizedSchema: Parameters<typeof rehypeSanitize>[0] = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    a: [ ...(defaultSchema.attributes?.a || []), ['target'], ['rel'] ],
    code: [ ...(defaultSchema.attributes?.code || []), ['className'] ],
    img: [ ...(defaultSchema.attributes?.img || []), ['src'], ['alt'], ['title'], ['loading'], ['decoding'] ],
  },
};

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

export const BlogDetails: FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { hash } = useLocation();
  const blog = blogs.find((entry) => entry.slug === slug);
  const safeSlug = slug && isValidSlug(slug) ? slug : null;
  const [result, setResult] = useState<{ slug: string; content?: string; headingId?: string; error?: string } | null>(null);
  const [zoom, setZoom] = useState<{ slug: string; src: string } | null>(null);
  const current = result?.slug === safeSlug ? result : null;
  const loading = !!safeSlug && !current;
  const error = !safeSlug ? 'Invalid article identifier.' : current?.error;
  const content = current?.content;
  const heading = blog?.title ?? safeSlug?.replace(/-/g, ' ') ?? 'Article not found';

  useEffect(() => {
    if (!safeSlug) return;
    const controller = new AbortController();
    async function fetchBlog(slug: string) {
      try {
        const response = await fetch(`/blogs/${encodeURIComponent(slug)}.md`, {
          credentials: 'same-origin',
          headers: { Accept: 'text/markdown, text/plain; q=0.9' },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Failed to load (${response.status})`);
        const markdown = (await response.text()).replace(/\r\n/g, '\n').trimStart();
        const body = markdown.replace(/^---\n[\s\S]+?\n---(?:\n|$)/, '').trimStart();
        if (!controller.signal.aborted) {
          const firstHeading = body.match(/^# ([^\n]+)(?:\n|$)/);
          setResult({
            slug,
            content: firstHeading ? body.slice(firstHeading[0].length) : body,
            headingId: firstHeading ? headingSlug(firstHeading[1].trim()) : undefined,
          });
        }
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
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-gradient-to-tr from-black via-slate-900 to-gray-900 text-sky-200 pt-28 pb-20 px-3 sm:px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: '0 0 200px 100px rgba(14, 116, 144, 0.3), 0 0 400px 200px rgba(14, 116, 144, 0.15)', filter: 'blur(80px)', zIndex: 0 }} />

      <div className="container mx-auto max-w-7xl relative z-10">
        <ScrollAnimation direction="up" delay={0.1}>
          <h1 id={current?.headingId} className="scroll-mt-24 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-center mb-4 leading-tight tracking-wide ">
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-sky-400 text-transparent bg-clip-text drop-shadow-lg">
              {heading}
            </span>
          </h1>
        </ScrollAnimation>

        {/* Makale çok uzun olduğu için ScrollAnimation ile sarmalanmıyor:
            görünürlük gözlemcisi tetiklenmeyip içeriği görünmez bırakabiliyor (özellikle yeni sekmede açılınca) */}
        <div>
          <article className="prose prose-invert mx-auto w-full max-w-full sm:max-w-2xl md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-white/5 border border-cyan-300/10 rounded-xl sm:rounded-3xl px-2 sm:px-4 md:px-6 lg:px-10 py-4 sm:py-8 md:py-12 shadow-xl prose-p:max-w-none prose-headings:max-w-none prose-headings:scroll-mt-24 prose-code:before:content-none prose-code:after:content-none" style={{ lineHeight: '1.9', fontFamily: "'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", wordBreak: 'break-word', boxShadow: '0 8px 32px 0 rgba(14, 116, 144, 0.5)', color: '#e2e8f0', transition: 'all 0.3s ease', fontSize: '1.15rem', backdropFilter: 'none' }}>
            {loading && (<p role="status" className="text-center font-mono text-cyan-200">Loading blog content...</p>)}
            {error && (<p role="alert" className="text-center font-mono text-red-300">{error}</p>)}
            {!loading && !error && (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                // rehypeSlug, sanitize'dan SONRA çalışmalı; aksi halde id'lere "user-content-" öneki eklenir
                rehypePlugins={[[rehypeSanitize, sanitizedSchema], rehypeSlug, articleHeadings]}
                urlTransform={(url, key) => (key === 'href' || key === 'src') && !isHttpUrl(url) ? undefined : url}
                components={{
                  th: MarkdownHeaderCell,
                  input: ({ type, checked, disabled }) => (
                    <input type={type} checked={checked} disabled={disabled} aria-label={checked ? 'Completed task' : 'Incomplete task'} readOnly />
                  ),
                  a: ({ href, children, title }) => {
                    const className = 'text-sky-300 underline underline-offset-2 hover:text-sky-200';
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
                        className={`my-4 inline-block max-w-full align-middle transition-transform ${isZoomed ? 'relative z-10 scale-125' : ''}`}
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

        <ScrollAnimation direction="up" delay={0.3}>
          <div className="mt-8 sm:mt-12 md:mt-16 text-center">
            <Link to="/blog" className="inline-block mt-6 px-8 py-3 border-2 border-sky-400/50 rounded-lg font-mono text-lg hover:bg-sky-500/20 hover:border-white hover:text-white transition duration-300 cursor-pointer">← Back to Blog List</Link>
          </div>
        </ScrollAnimation>
      </div>
    </main>
  );
};

export default BlogDetails;
