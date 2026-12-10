import { sitePaths } from '../data/siteLanguage';
import { aboutPaths } from '../data/community';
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
    ? [['Nereden başlayayım?', 'Bir site açtığında arkada neler oluyor? Şüpheli bir e-postayı görünce neye bakarsın? Rehberde bu sorulardan başlıyoruz.', turkishGuide.path], ['Canlı yayınlarımızın kayıtlarını izle', 'Bir yayını kaçırdıysan dert etme. Daha önce yaptığımız yayınların kayıtlarına buradan ulaşabilirsin.', sitePaths.events.tr], ['Bize nasıl destek olabilirsin?', 'Bir makale yazmak ya da online etkinliğe katılmak mı istiyorsun? Bize anlat. Bir proje fikrin varsa onu da getir, biz sana nasıl destek olabiliriz beraber bakalım.', '/topluluk/#contribute']]
    : [['Where should I start?', 'What happens when a website loads? What do you look for in a suspicious email? Our guide starts with questions like these.', beginnerGuide.path], ['Watch our past live sessions', 'Missed a live session? You can catch up on the recordings here.', '/events/'], ['How can you help?', 'Want to write an article or take part in an online event? Tell us. If you have a project idea, bring it and let’s see how we can help.', '/community/#contribute']];
  return (
    <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
    <ul className="grid gap-3 sm:grid-cols-3">
      {paths.map(([title, description, href]) => (
        <li key={href}><a className="block h-full rounded-xl border border-line bg-panel p-4 hover:border-brand" href={href}>
          <span className="font-semibold text-brand">{title}</span>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </a></li>
      ))}
    </ul>
    <a className="mt-4 inline-block text-sm text-brand underline underline-offset-2" href="#latest">
      {language === 'tr' ? 'Son yayınlara ve makalelere geç' : 'Skip to the latest articles and videos'}
    </a>
    </div>
  );
}

export function CommunityFooter({ language }: { language: 'tr' | 'en' }): React.ReactElement {
  const tr = language === 'tr';
  return (
    <footer className="border-t border-line px-5 py-8">
      <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-3 text-sm text-muted" aria-label={tr ? 'Alt menü' : 'Footer'}>
        <a href={tr ? turkishGuide.path : beginnerGuide.path}>{tr ? 'Nereden başlayayım?' : 'Start learning'}</a>
        <a href={tr ? "/topluluk/" : "/community/"}>{tr ? 'Topluluk ve kurallar' : 'Community and guidelines'}</a>
        <a href={tr ? "/topluluk/#contribute" : "/community/#contribute"}>{tr ? 'Bize nasıl destek olabilirsin?' : 'How can you help?'}</a>
        <a href={aboutPaths[language]}>{tr ? 'Hakkımızda' : 'About'}</a>
        <a href={sitePaths.team[language]}>{tr ? 'Ekip' : 'Team'}</a>
        <a href={sitePaths.contact[language]}>{tr ? 'İletişim' : 'Contact'}</a>
        <a href="/feed.xml">RSS</a>
        <a href={telegramUrl} data-track="join_click" data-placement="footer">Telegram</a>
      </nav>
    </footer>
  );
}

export function CommunityImpact({ language, showJoin = true }: { language: 'tr' | 'en'; showJoin?: boolean }): React.ReactElement {
  const tr = language === 'tr';
  const stats = [
    { value: blogs.length, label: tr ? 'Yayımlanmış makale' : 'Published articles', href: blogPaths[language] },
    { value: getPastEvents().filter(({ youtubeUrl }) => youtubeUrl).length, label: tr ? 'Kayıtlı etkinlik' : 'Recorded events', href: sitePaths.events[language] },
    { value: youtubeViews.views, label: tr ? 'Toplam YouTube görüntülemesi' : 'Cumulative YouTube views', href: youtubeUrl },
  ];
  return (
    <section className="border-t border-line px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-2xl font-semibold">{tr ? 'Birlikte yaptığımız işlerden bazıları' : 'A few things we’ve done together'}</h2>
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
        {showJoin && <a className="brand-action mt-5 inline-flex rounded-lg px-4 py-2" href={telegramUrl} data-track="join_click" data-placement="home_impact">
          {tr ? 'Telegram’da bize katıl' : 'Join the Telegram group'}
        </a>}
      </div>
    </section>
  );
}
