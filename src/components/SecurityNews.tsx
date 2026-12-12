import React from 'react';
import { cyberWatchPaths } from '../data/cyberWatch';
import { ArrowUpRight } from 'lucide-react';
import { alert, articles, updatedAt } from '../data/security-news.json';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function SecurityNews({ language = 'en' }: { language?: 'en' | 'tr' }) {
  const tr = language === 'tr';
  if (!articles.length) return null;

  return React.createElement(
    'section',
    {
      id: 'security-news',
      'aria-labelledby': 'security-news-title',
      className: 'scroll-mt-24 border-t border-line bg-canvas px-4 py-10 sm:px-8 sm:py-12',
    },
    <div className="mx-auto max-w-6xl">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 id="security-news-title" className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {tr ? 'Siber güvenlik gündemi' : 'Cybersecurity news'}
        </h2>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <p className="text-xs text-muted">
            {tr ? 'Güncellendi' : 'Updated'} <time dateTime={updatedAt}>{dateFormat.format(new Date(updatedAt))}</time>
          </p>
          <a href={cyberWatchPaths[language]} hrefLang={language} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline">
            {tr ? 'Siber Olaylar’ı aç' : 'Open Cyber Watch'} <ArrowUpRight aria-hidden="true" size={14} />
          </a>
        </div>
      </div>
      {alert && (
        <a
          id="security-alert"
          href={alert.url}
          className="group mb-4 flex items-center justify-between gap-3 rounded-xl border border-line border-l-brand bg-panel p-4 transition-colors hover:border-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <div className="min-w-0">
            <p className="flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
              <span className="font-semibold text-brand">{tr ? 'Güvenlik uyarısı' : 'Security alert'}</span>
              <span>CISA KEV</span>
              <time dateTime={alert.dateAdded}>
                {tr ? 'Eklenme' : 'Added'} {dateFormat.format(new Date(alert.dateAdded))}
              </time>
            </p>
            <h3 lang="en" className="mt-1 break-words text-sm font-medium text-ink group-hover:text-brand">{alert.title}</h3>
          </div>
          <ArrowUpRight aria-hidden="true" size={16} className="shrink-0 text-muted group-hover:text-brand" />
        </a>
      )}
      <ul id="security-news-articles" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map(({ title, url, publishedAt }) => (
          <li key={url} className="min-w-0">
            <a
              href={url}
              className="group flex h-full gap-3 rounded-xl border border-line bg-panel p-4 transition-colors hover:border-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap gap-x-2 gap-y-1 break-all text-xs text-muted">
                  <span>{new URL(url).hostname.replace(/^www\./, '')}</span>
                  <span aria-hidden="true">·</span>
                  <time className="whitespace-nowrap" dateTime={publishedAt}>
                    {dateFormat.format(new Date(publishedAt))}
                  </time>
                </p>
                <h3 lang="en" className="mt-2 break-words text-sm font-medium leading-snug text-ink group-hover:text-brand">
                  {title}
                </h3>
              </div>
              <ArrowUpRight aria-hidden="true" size={16} className="shrink-0 text-muted group-hover:text-brand" />
            </a>
          </li>
        ))}
      </ul>
    </div>,
  );
}
