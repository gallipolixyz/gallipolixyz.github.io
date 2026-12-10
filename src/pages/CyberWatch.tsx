import React from 'react';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cyberWatchCopy } from '../data/cyberWatchCopy';
import type { SiteLanguage } from '../data/siteLanguage';
import { cyberWatchArchivePath, cyberWatchDataPath, type CyberWatchData, type CyberWatchEvent } from '../data/cyberWatch';

const dateOptions = {
  day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short',
} as const;
const dateFormat = { en: new Intl.DateTimeFormat('en-GB', dateOptions), tr: new Intl.DateTimeFormat('tr-TR', dateOptions) };
type WatchCopy = (typeof cyberWatchCopy)[SiteLanguage];
const control = 'min-h-11 w-full rounded-lg border border-line bg-panel px-3 text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand';
const focusLink = 'rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand';
const day = 86_400_000;

function DateLabel({ value, language }: { value: string; language: SiteLanguage }) {
  return <time dateTime={value} className="tabular-nums">{dateFormat[language].format(new Date(value))}</time>;
}

function status(event: CyberWatchEvent, copy: WatchCopy) {
  if (event.withdrawn) return copy.withdrawn;
  if (event.confirmed) return copy.confirmed;
  if (event.fixed) return copy.patch;
  if (event.kind === 'service') return event.active ? copy.ongoing : copy.incident;
  return event.kind === 'advisory' ? copy.advisory : copy.reported;
}

function EventCard({ event, open = false, products, language, onWatch }: {
  event: CyberWatchEvent; open?: boolean; products: string[]; language: SiteLanguage; onWatch?: (product: string) => void;
}) {
  const copy = cyberWatchCopy[language];
  const hasTimeline = event.updates.length > 1 || event.details.length > 0;
  return (
    <li id={`watch-${event.id}`} className="scroll-mt-24 rounded-xl border border-line bg-panel/70">
      <article>
        <a
          href={event.url}
          className="group flex items-start justify-between gap-4 rounded-xl p-4 hover:bg-brand/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand sm:p-5"
        >
          <div className="min-w-0">
            <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
              <span>{copy.topics[event.kind]}</span>
              <DateLabel value={event.updatedAt} language={language} />
            </p>
            <h3 lang="en" className="mt-1.5 break-words text-base font-semibold leading-snug text-ink group-hover:text-brand">{event.title}</h3>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
              <span className={event.confirmed ? 'font-semibold text-brand' : 'text-muted'}>{status(event, copy)}</span>
              {event.confirmed && event.fixed && <span className="text-muted">{copy.patch}</span>}
              {event.ids.slice(0, 3).map((id) => <span key={id} className="break-all font-mono text-muted">{id}</span>)}
              <span className="break-all text-muted">{event.publisher}</span>
            </p>
          </div>
          <ArrowUpRight aria-hidden="true" size={17} className="mt-1 shrink-0 text-brand" />
        </a>
        {!!event.products.length && (
          <ul aria-label={copy.products} className="flex flex-wrap gap-2 px-4 pb-3 sm:px-5">
            {event.products.slice(0, 3).map((product) => (
              <li key={product} className="max-w-full">
                {onWatch ? (
                  <button type="button" aria-pressed={products.includes(product)} onClick={() => onWatch(product)}
                    title={`${copy.follow}: ${product}`}
                    className={`min-h-10 max-w-full break-words rounded-md border border-line px-2.5 text-left text-xs text-muted hover:text-ink aria-pressed:border-brand aria-pressed:text-ink ${focusLink}`}>
                    {products.includes(product) ? '✓ ' : '+ '}{product}
                  </button>
                ) : <span className="break-words text-xs text-muted">{product}</span>}
              </li>
            ))}
          </ul>
        )}
        {hasTimeline && (
          <details open={open || undefined} className="border-t border-line">
            <summary className={`flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 text-sm text-brand sm:px-5 ${focusLink}`}>
              {copy.timeline} <ChevronDown aria-hidden="true" size={15} />
            </summary>
            <div className="space-y-4 px-4 pb-5 text-sm sm:px-5">
              {!!event.details.length && (
                <ul aria-label={copy.versions} className="space-y-1 break-words text-muted">
                  {event.details.map((detail) => <li key={detail}>{detail}</li>)}
                </ul>
              )}
              <p className="text-xs text-muted">{copy.first} <DateLabel value={event.firstAt} language={language} /></p>
              <ol className="space-y-3 border-l border-line pl-3">
                {event.updates.map((update, index) => (
                  <li key={`${update.url}:${update.at}:${index}`} className="break-words">
                    <a href={update.url} className={`text-ink underline decoration-line underline-offset-4 hover:text-brand ${focusLink}`}>
                      {copy.updates[update.label] ?? update.label}
                    </a>
                    <p className="mt-1 text-xs text-muted">{update.publisher} · <DateLabel value={update.at} language={language} /></p>
                  </li>
                ))}
              </ol>
            </div>
          </details>
        )}
      </article>
    </li>
  );
}

function readLocal(key: string) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function writeLocal(key: string, value: string) {
  try { window.localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}

function readVisitBaseline() {
  const saved = readLocal('cyber-watch-last-visit');
  try {
    const baseline = window.sessionStorage.getItem('cyber-watch-visit-baseline');
    if (baseline !== null) return Date.parse(baseline);
  } catch { /* Keep the browser-wide timestamp if session storage is disabled. */ }
  return Date.parse(saved ?? '');
}

function recordVisit(baseline: number) {
  try {
    if (window.sessionStorage.getItem('cyber-watch-visit-baseline') !== null) return;
    window.sessionStorage.setItem('cyber-watch-visit-baseline', Number.isFinite(baseline) ? new Date(baseline).toISOString() : '');
  } catch { /* The browser-wide visit timestamp can still be saved. */ }
  writeLocal('cyber-watch-last-visit', new Date().toISOString());
}

async function fetchSnapshot(path: string, signal: AbortSignal) {
  const response = await fetch(path, { signal });
  if (!response.ok) throw new Error('Cyber Watch is unavailable');
  const snapshot = await response.json() as CyberWatchData;
  if (snapshot.version !== 1 || !Array.isArray(snapshot.events)) throw new Error('Invalid Cyber Watch snapshot');
  return snapshot;
}

export function CyberWatchContent({ data, language = 'en', search = '', onSearchChange }: {
  data: CyberWatchData; language?: SiteLanguage; search?: string; onSearchChange?: (search: string) => void;
}) {
  const copy = cyberWatchCopy[language];
  const interactive = Boolean(onSearchChange);
  const filters = React.useMemo(() => {
    const query = new URLSearchParams(search);
    const range = query.get('range');
    const topic = query.get('topic');
    const evidence = query.get('evidence');
    return {
      range: range === '7d' || range === 'visit' || range === '30d' ? range : '24h',
      topic: topic && Object.prototype.hasOwnProperty.call(copy.topics, topic) ? topic : 'all',
      evidence: evidence === 'confirmed' || evidence === 'patch' || evidence === 'withdrawn' ? evidence : 'all',
      q: (query.get('q') ?? '').slice(0, 120), event: query.get('event') ?? '',
    };
  }, [search, copy.topics]);
  const [products, setProducts] = React.useState<string[]>(() => {
    if (!interactive) return [];
    try {
      const parsed: unknown = JSON.parse(readLocal('cyber-watch-products') ?? '[]');
      return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string').slice(0, 40) : [];
    } catch { return []; }
  });
  const [archive, setArchive] = React.useState<CyberWatchData>();
  const [archiveError, setArchiveError] = React.useState(false);
  const [archiveAttempt, setArchiveAttempt] = React.useState(0);
  const wantsArchive = interactive && (filters.range !== '24h' ||
    (!!filters.event && !data.events.some(({ id }) => id === filters.event)));
  React.useEffect(() => {
    if (!wantsArchive || archive) return;
    const controller = new AbortController();
    fetchSnapshot(cyberWatchArchivePath, controller.signal).then(setArchive)
      .catch(() => { if (!controller.signal.aborted) setArchiveError(true); });
    return () => controller.abort();
  }, [wantsArchive, archive, archiveAttempt]);

  const [following, setFollowing] = React.useState(() => interactive && readLocal('cyber-watch-followed-only') === 'true');
  const [limit, setLimit] = React.useState(20);
  const [previousVisit] = React.useState(() => interactive ? readVisitBaseline() : NaN);
  const reference = interactive ? Date.now() : Date.parse(data.publishedAt);
  const change = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, event: '' };
    setLimit(20);
    const query = new URLSearchParams();
    if (next.range !== '24h') query.set('range', next.range);
    if (next.topic !== 'all') query.set('topic', next.topic);
    if (next.evidence !== 'all') query.set('evidence', next.evidence);
    if (next.q) query.set('q', next.q);
    onSearchChange?.(query.toString());
  };
  const toggleProduct = (product: string) => {
    const next = products.includes(product) ? products.filter((p) => p !== product) : [...products.slice(-39), product];
    setProducts(next);
    writeLocal('cyber-watch-products', JSON.stringify(next));
  };

  React.useEffect(() => {
    if (interactive) recordVisit(previousVisit);
  }, [interactive, previousVisit]);
  React.useEffect(() => {
    if (filters.event) document.getElementById(`watch-${filters.event}`)?.scrollIntoView();
  }, [filters.event, archive]);

  const cutoff = filters.range === 'visit' && Number.isFinite(previousVisit) ? previousVisit
    : reference - day * (filters.range === '30d' ? 30 : filters.range === '7d' ? 7 : 1);
  const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const attention = data.events.filter((event) => event.confirmed && !event.withdrawn && Date.parse(event.updatedAt) >= reference - 7 * day).slice(0, 3);
  const matches = (archive?.events ?? data.events).filter((event) => {
    if (event.id === filters.event) return true;
    if (Date.parse(event.updatedAt) < cutoff || (filters.topic !== 'all' && filters.topic !== event.kind)) return false;
    if (filters.evidence === 'confirmed' && !event.confirmed) return false;
    if (filters.evidence === 'patch' && !event.fixed) return false;
    if (filters.evidence === 'withdrawn' && !event.withdrawn) return false;
    if (following && products.length > 0 && !event.products.some((name) => products.includes(name))) return false;
    const searchable = [event.title, ...event.ids, ...event.products, event.publisher].join(' ').toLowerCase();
    return words.every((word) => searchable.includes(word));
  });
  const pinned = matches.find((event) => event.id === filters.event);
  const visible = pinned ? [pinned, ...matches.filter((event) => event !== pinned)].slice(0, limit) : matches.slice(0, limit);
  const delayed = data.sources.filter((source) => !source.ok || !source.lastSuccessAt || reference - Date.parse(source.lastSuccessAt) > 4 * 3_600_000).length;

  return (
    <article lang={language} className="space-y-8">
      <header className="page-masthead space-y-3 text-left">
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">{copy.title}</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-muted">{copy.description}</p>
        <p className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <span>{copy.snapshot} <DateLabel value={data.publishedAt} language={language} /></span>
          <a className={`text-brand underline underline-offset-4 ${focusLink}`} href="#cyber-watch-sources">
            {delayed ? copy.delayedCount(delayed) : copy.sources}
          </a>
        </p>
      </header>

      {!!attention.length && (
        <section aria-labelledby="watch-priority">
          <h2 id="watch-priority" className="mb-3 text-xl font-semibold text-ink">{copy.priority}</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {attention.map((event) => (
              <li key={event.id} className="flex min-w-0 flex-col gap-2 rounded-xl border border-line border-l-brand bg-panel p-4">
                <p className="text-xs font-semibold text-brand">{copy.known} · CISA KEV</p>
                <a lang="en" href={event.url} className={`break-words font-semibold leading-snug text-ink hover:text-brand ${focusLink}`}>{event.title}</a>
                <a href={`?event=${event.id}#watch-${event.id}`} className={`mt-auto w-fit text-sm text-brand underline underline-offset-4 ${focusLink}`}>{copy.timeline}</a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="watch-updates" className="space-y-4">
        <h2 id="watch-updates" className="text-2xl font-semibold text-ink">{copy.changes}</h2>
        {interactive && (
          <div className="space-y-4 rounded-xl border border-line bg-panel/60 p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_1fr_1.25fr_1.15fr]">
              <label className="grid gap-1.5 text-sm text-muted">{copy.search}
                <span className="relative">
                  <Search aria-hidden="true" size={16} className="pointer-events-none absolute left-3 top-3.5" />
                  <input value={filters.q} maxLength={120} className={`${control} pl-9`} type="search" placeholder={copy.placeholder}
                    onChange={(event) => change({ q: event.target.value })} />
                </span>
              </label>
              <label className="grid gap-1.5 text-sm text-muted">{copy.range}
                <select value={filters.range} onChange={(event) => change({ range: event.target.value })} className={control}>
                  <option value="24h">{copy.today}</option><option value="7d">{copy.week}</option>
                  <option value="30d">{copy.month}</option><option value="visit">{copy.visit}</option>
                </select>
              </label>
              <label className="grid gap-1.5 text-sm text-muted">{copy.topic}
                <select value={filters.topic} onChange={(event) => change({ topic: event.target.value })} className={control}>
                  <option value="all">{copy.allTopics}</option>
                  {Object.entries(copy.topics).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
                </select>
              </label>
              <label className="grid gap-1.5 text-sm text-muted">{copy.evidence}
                <select value={filters.evidence} onChange={(event) => change({ evidence: event.target.value })} className={control}>
                  <option value="all">{copy.allUpdates}</option><option value="confirmed">{copy.confirmed}</option>
                  <option value="patch">{copy.patch}</option><option value="withdrawn">{copy.withdrawnFilter}</option>
                </select>
              </label>
            </div>
            {filters.range === 'visit' && !Number.isFinite(previousVisit) && <p className="text-sm text-muted">{copy.noVisit}</p>}
            <details>
              <summary className={`min-h-10 cursor-pointer py-2 text-sm text-brand ${focusLink}`}>{copy.watchlist}{products.length ? ` (${products.length})` : ''}</summary>
              <p className="mb-2 text-sm text-muted">{copy.watchHelp}</p>
              {!!products.length && (
                <div className="flex flex-wrap items-center gap-3">
                  <label className="flex min-h-10 items-center gap-2 text-sm text-ink">
                    <input type="checkbox" checked={following} onChange={(event) => { setFollowing(event.target.checked); writeLocal('cyber-watch-followed-only', String(event.target.checked)); setLimit(20); }} />
                    {copy.followedOnly}
                  </label>
                  {products.map((product) => (
                    <button key={product} type="button" onClick={() => { toggleProduct(product); if (products.length === 1) { setFollowing(false); writeLocal('cyber-watch-followed-only', 'false'); } }}
                      className={`min-h-10 rounded-md border border-line px-2.5 text-sm text-muted ${focusLink}`}>{copy.remove}: {product}</button>
                  ))}
                </div>
              )}
            </details>
          </div>
        )}
        {wantsArchive && !archive && (
          <p role="status" className="text-sm text-muted">{archiveError ? (
            <>{copy.archiveError} <button type="button" className={`text-brand underline ${focusLink}`}
              onClick={() => { setArchiveError(false); setArchiveAttempt(archiveAttempt + 1); }}>{copy.retryArchive}</button></>
          ) : copy.archiveLoading}</p>
        )}
        <p aria-live="polite" className="text-sm text-muted">{copy.resultCount(matches.length)}</p>
        {visible.length ? (
          <ul className="space-y-3">
            {visible.map((event) => <EventCard key={event.id} event={event} open={event.id === filters.event} products={products} language={language} onWatch={interactive ? toggleProduct : undefined} />)}
          </ul>
        ) : <p className="rounded-xl border border-line p-4 text-muted">{copy.empty}</p>}
        {interactive && visible.length < matches.length && (
          <button type="button" onClick={() => setLimit(limit + 20)}
            className={`min-h-11 rounded-lg border border-line px-4 text-sm font-medium text-brand ${focusLink}`}>{copy.more}</button>
        )}
      </section>

      <details id="cyber-watch-sources" className="scroll-mt-24 rounded-xl border border-line bg-panel p-4 sm:p-5">
        <summary className={`min-h-11 cursor-pointer py-2 font-semibold text-ink ${focusLink}`}>{copy.sources}</summary>
        <ul className="divide-y divide-line">
          {data.sources.map((source) => {
            const stale = source.lastSuccessAt && reference - Date.parse(source.lastSuccessAt) > 4 * 3_600_000;
            return (
              <li key={source.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 text-sm">
                <span className="text-ink">{source.id === 'lobsters' && language === 'tr' ? 'Topluluk seçkisi' : source.label}</span>
                <span className="text-muted">{source.lastSuccessAt ? (
                  <>{!source.ok || stale ? `${copy.delayed} · ` : `${copy.checked} `}<DateLabel value={source.lastSuccessAt} language={language} /></>
                ) : copy.unavailable}</span>
              </li>
            );
          })}
        </ul>
      </details>
    </article>
  );
}

export default function CyberWatch({ language }: { language: SiteLanguage }) {
  const copy = cyberWatchCopy[language];
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [data, setData] = React.useState<CyberWatchData>();
  const [attempt, setAttempt] = React.useState(0);
  const [error, setError] = React.useState(false);
  React.useEffect(() => {
    const controller = new AbortController();
    fetchSnapshot(cyberWatchDataPath, controller.signal).then(setData)
      .catch(() => { if (!controller.signal.aborted) setError(true); });
    return () => controller.abort();
  }, [attempt]);

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-8" lang={language}>
      {data ? <CyberWatchContent data={data} language={language} search={search}
        onSearchChange={(next) => navigate({ pathname, search: next }, { replace: true, preventScrollReset: true })} /> : (
        <>
          <h1 className="text-4xl font-bold text-ink">{copy.title}</h1>
          <p role="status" className="mt-3 text-muted">{error ? copy.loadError : copy.loading}</p>
          {error && <button type="button" className="mt-4 min-h-11 rounded-lg border border-line px-4 text-brand"
            onClick={() => { setError(false); setAttempt(attempt + 1); }}>{copy.retry}</button>}
        </>
      )}
    </main>
  );
}
