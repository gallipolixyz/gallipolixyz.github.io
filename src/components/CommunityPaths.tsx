import { blogPaths } from '../data/blogCopy';
import React from 'react';

import { beginnerGuide } from '../data/beginnerGuide';
import { turkishGuide } from '../data/turkishGuide';
import { blogs } from '../data/blogs';
import { getPastEvents } from '../data/events';
import { youtubeViews } from '../data/youtubeViews';
import { telegramUrl, youtubeUrl } from '../data/communityChannels';

export function CommunityPaths({ language }: { language: 'tr' | 'en' }): React.ReactElement {
  const paths = language === 'tr'
    ? [['Öğrenmeye başla', 'Ağ ve web temellerinden güvenlik operasyonlarına ilerle.', turkishGuide.path], ['Kayıtları izle', 'Uzman yayınlarını ve geçmiş eğitimleri keşfet.', '/events/'], ['Katkı ver', 'Bir makale, online buluşma ya da proje fikrin varsa anlat.', '/topluluk/#contribute']]
    : [['Start learning', 'Follow a practical roadmap and try your first exercise.', beginnerGuide.path], ['Watch recordings', 'Explore expert talks and past training sessions.', '/events/'], ['Contribute', 'Bring an article, talk, or project idea.', '/community/#contribute']];
  return (
    <ul className="mx-auto grid max-w-6xl gap-3 px-5 py-6 sm:grid-cols-3 sm:px-8">
      {paths.map(([title, description, href]) => (
        <li key={href}><a className="block h-full rounded-xl border border-line bg-panel p-4 hover:border-brand" href={href}>
          <span className="font-semibold text-brand">{title}</span>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </a></li>
      ))}
    </ul>
  );
}

export function CommunityFooter({ language }: { language: 'tr' | 'en' }): React.ReactElement {
  const tr = language === 'tr';
  return (
    <footer className="border-t border-line px-5 py-8">
      <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-3 text-sm text-muted" aria-label={tr ? 'Alt menü' : 'Footer'}>
        <a href={tr ? turkishGuide.path : beginnerGuide.path}>{tr ? 'Nereden başlayayım?' : 'Start learning'}</a>
        <a href={tr ? "/topluluk/" : "/community/"}>{tr ? 'Topluluk ve kurallar' : 'Community and guidelines'}</a>
        <a href={tr ? "/topluluk/#contribute" : "/community/#contribute"}>{tr ? 'Katkı ver' : 'Contribute'}</a>
        <a href="/about/">{tr ? 'Hakkımızda' : 'About'}</a>
        <a href="/teams/">{tr ? 'Ekip' : 'Team'}</a>
        <a href="/contact/">{tr ? 'İletişim' : 'Contact'}</a>
        <a href="/feed.xml">RSS</a>
        <a href={telegramUrl} data-track="join_click" data-placement="footer">Telegram</a>
      </nav>
    </footer>
  );
}

export function CommunityImpact({ language }: { language: 'tr' | 'en' }): React.ReactElement {
  const tr = language === 'tr';
  const stats = [
    { value: blogs.length, label: tr ? 'Yayımlanmış makale' : 'Published articles', href: blogPaths[language] },
    { value: getPastEvents().filter(({ youtubeUrl }) => youtubeUrl).length, label: tr ? 'Kayıtlı etkinlik' : 'Recorded events', href: '/events/' },
    { value: youtubeViews.views, label: tr ? 'Toplam YouTube görüntülemesi' : 'Cumulative YouTube views', href: youtubeUrl },
  ];
  return (
    <section className="border-t border-line px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl font-semibold">{tr ? 'Beraber ürettiklerimiz' : 'What the community has shared'}</h2>
        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          {stats.map(({ value, label, href }) => (
            <div key={href} className="rounded-lg border border-line bg-panel p-4">
              <dt className="text-sm text-muted"><a href={href} className="underline underline-offset-2">{label}</a></dt>
              <dd className="mt-1 text-2xl font-semibold text-ink">{new Intl.NumberFormat(tr ? 'tr-TR' : 'en-US').format(value)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted">
          {tr ? 'YouTube ölçüm tarihi' : 'YouTube snapshot date'} <time dateTime={youtubeViews.updatedAt}>{youtubeViews.updatedAt.slice(0, 10)}</time>
        </p>
        <a className="brand-action mt-5 inline-flex rounded-lg px-4 py-2" href={telegramUrl} data-track="join_click" data-placement="home_impact">
          {tr ? 'Telegram’da bize katıl' : 'Join the Telegram group'}
        </a>
      </div>
    </section>
  );
}
