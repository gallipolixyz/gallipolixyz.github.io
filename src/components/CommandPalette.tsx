import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchEntries, searchIndex, suggestedEntries, type SearchEntry, type SearchKind } from '../data/siteSearch';
import type { SiteLanguage } from '../data/siteLanguage';

const copy: Record<SiteLanguage, {
  label: string; prompt: string; placeholder: string; kinds: Record<SearchKind, string>;
  suggestions: string; results: (count: number) => string; empty: (query: string) => string;
  move: string; open: string; close: string;
}> = {
  tr: {
    label: 'Sitede ara',
    prompt: 'gelibolu:~$',
    placeholder: 'makale, program ya da etkinlik ara',
    kinds: { page: 'sayfa', article: 'makale', program: 'program', event: 'etkinlik' },
    suggestions: '# sayfalar ve son makaleler',
    results: (count) => `# ${count} sonuç`,
    empty: (query) => `“${query}” için sonuç yok. Başka bir kelime dene.`,
    move: 'gez', open: 'aç', close: 'kapat',
  },
  en: {
    label: 'Search the site',
    prompt: 'gallipoli:~$',
    placeholder: 'search articles, programs and events',
    kinds: { page: 'page', article: 'article', program: 'program', event: 'event' },
    suggestions: '# pages and latest articles',
    results: (count) => `# ${count} ${count === 1 ? 'result' : 'results'}`,
    empty: (query) => `No results for “${query}”. Try another word.`,
    move: 'move', open: 'open', close: 'close',
  },
};

export default function CommandPalette({ language, open, onClose }: { language: SiteLanguage; open: boolean; onClose: () => void }) {
  const text = copy[language];
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const index = useMemo(() => searchIndex(language), [language]);
  const searching = query.trim().length > 0;
  const results = useMemo(() => (searching ? searchEntries(index, query) : suggestedEntries(index)), [index, query, searching]);
  const optionId = (position: number) => `${listId}-option-${position}`;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      setQuery('');
      setActive(0);
      element.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => () => { document.documentElement.style.overflow = ''; }, []);

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [active, results]);

  const go = (entry: SearchEntry) => {
    onClose();
    navigate(entry.path);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!results.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + results.length) % results.length);
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      go(results[Math.min(active, results.length - 1)]);
    }
  };

  const onResultClick = (event: MouseEvent<HTMLAnchorElement>, entry: SearchEntry) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(entry);
  };

  return (
    <dialog
      ref={dialog}
      aria-label={text.label}
      onClose={() => { document.documentElement.style.overflow = ''; onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
      className="mx-auto mt-[12vh] w-[min(44rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-xl border border-line bg-canvas p-0 font-mono text-ink shadow-[0_24px_80px_-12px_rgba(0,0,0,0.9)] backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div>
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 transition-colors focus-within:border-brand/60">
          <span aria-hidden="true" className="shrink-0 text-sm text-brand">{text.prompt}</span>
          <input
            type="text"
            role="combobox"
            aria-label={text.label}
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(Math.min(active, results.length - 1)) : undefined}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={onKeyDown}
            placeholder={text.placeholder}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink caret-brand placeholder:text-muted focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded border border-line px-1.5 py-0.5 text-[11px] text-muted sm:inline">esc</kbd>
        </div>

        <div className="max-h-[min(60vh,30rem)] overflow-y-auto px-2 py-2">
          <p className="px-3 pb-2 pt-1 text-xs text-muted" aria-hidden="true">
            {searching ? (results.length ? text.results(results.length) : text.empty(query.trim())) : text.suggestions}
          </p>
          <ul ref={list} id={listId} role="listbox" aria-label={text.label}>
            {results.map((entry, position) => {
              const selected = position === Math.min(active, results.length - 1);
              return (
                <li key={entry.id} role="presentation">
                  <a
                    id={optionId(position)}
                    role="option"
                    aria-selected={selected}
                    href={entry.path}
                    tabIndex={-1}
                    onClick={(event) => onResultClick(event, entry)}
                    onMouseMove={() => { if (!selected) setActive(position); }}
                    className={`flex items-start gap-3 rounded-lg px-3 ${entry.kind === 'page' ? 'py-1.5' : 'py-2'} ${selected ? 'bg-panel' : ''}`}
                  >
                    <span aria-hidden="true" className={`w-2 shrink-0 text-sm ${selected ? 'text-brand' : 'text-transparent'}`}>›</span>
                    <span className={`hidden w-[4.75rem] shrink-0 pt-px text-[11px] uppercase tracking-[0.08em] sm:block ${selected ? 'text-brand' : 'text-muted'}`}>
                      {text.kinds[entry.kind]}
                    </span>
                    {entry.kind === 'page' ? (
                      <span className="flex min-w-0 flex-1 items-baseline gap-3">
                        <span className="truncate text-sm text-ink">{entry.title}<span className="text-xs text-muted sm:hidden"> · {text.kinds.page}</span></span>
                        <span className="ml-auto hidden truncate text-xs text-muted sm:block">{entry.meta}</span>
                      </span>
                    ) : (
                      <span className="min-w-0 flex-1">
                        <span lang={entry.lang} className="line-clamp-2 text-sm text-ink sm:line-clamp-1">{entry.title}</span>
                        <span className="block truncate text-xs text-muted"><span className={`sm:hidden ${selected ? 'text-brand' : ''}`}>{text.kinds[entry.kind]} · </span>{entry.meta}</span>
                      </span>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-muted">
          <span><kbd className="text-ink">↑↓</kbd> {text.move}</span>
          <span><kbd className="text-ink">↵</kbd> {text.open}</span>
          <span><kbd className="text-ink">esc</kbd> {text.close}</span>
          <span role="status" className="sr-only">{searching ? (results.length ? text.results(results.length).slice(2) : text.empty(query.trim())) : ''}</span>
        </div>
      </div>
    </dialog>
  );
}
