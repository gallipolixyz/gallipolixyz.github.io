import React from 'react';
import { ArrowUp, ArrowUpRight, Github, Linkedin, Rss, Send, Youtube } from 'lucide-react';
import { beginnerGuide } from '../data/beginnerGuide';
import { blogPaths } from '../data/blogCopy';
import { aboutPaths } from '../data/community';
import { communityChannels, telegramUrl, youtubeUrl } from '../data/communityChannels';
import { cyberWatchPaths } from '../data/cyberWatch';
import { blogFeedPath, hallOfFamePaths } from '../data/routes';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import { turkishGuide } from '../data/turkishGuide';

const footerCopy = {
  en: {
    brand: 'Gallipoli',
    description: 'A volunteer cybersecurity community. Learn through original articles, practical guides and conversations with people in the field.',
    learn: 'Explore',
    community: 'Community',
    follow: 'Follow us',
    guide: 'Start learning',
    articles: 'Articles',
    events: 'Events and recordings',
    guidelines: 'Community and guidelines',
    contribute: 'Contribute',
    hallOfFame: 'Hall of Fame',
    about: 'About Gallipoli',
    team: 'Meet the team',
    contact: 'Contact',
    rss: 'RSS feed',
    top: 'Back to top',
    navigation: 'Footer',
  },
  tr: {
    brand: 'Gelibolu',
    description: 'Gönüllü bir siber güvenlik topluluğuyuz. Makaleler, uygulamalı rehberler ve alanında çalışan konuklarla birlikte öğreniyoruz.',
    learn: 'Keşfet',
    community: 'Topluluk',
    follow: 'Bizi takip et',
    guide: 'Başlangıç rehberi',
    articles: 'Makaleler',
    events: 'Etkinlikler ve kayıtlar',
    guidelines: 'Topluluk ve kurallar',
    contribute: 'Katkıda bulun',
    hallOfFame: 'Onur Listesi',
    about: 'Gelibolu hakkında',
    team: 'Ekibimiz',
    contact: 'İletişim',
    rss: 'RSS akışı',
    top: 'Başa dön',
    navigation: 'Alt menü',
  },
} as const;

const linkStyle = 'inline-flex min-h-11 sm:min-h-9 items-center gap-2 rounded-sm py-1 text-sm leading-snug text-muted transition-colors hover:text-brand focus-visible:text-ink';

export function CommunityFooter({ language }: { language: SiteLanguage }) {
  const copy = footerCopy[language];
  const tr = language === 'tr';
  const community = tr ? '/topluluk/' : '/community/';
  const groups = [
    {
      title: copy.learn,
      links: [[copy.guide, tr ? turkishGuide.path : beginnerGuide.path], [copy.articles, blogPaths[language]],
        [copy.events, sitePaths.events[language]], [tr ? 'Siber Olaylar' : 'Cyber Watch', cyberWatchPaths[language]]],
    },
    {
      title: copy.community,
      links: [[copy.about, aboutPaths[language]], [copy.team, sitePaths.team[language]],
        [copy.guidelines, community], [copy.contribute, `${community}#contribute`], [copy.hallOfFame, hallOfFamePaths[language]], [copy.contact, sitePaths.contact[language]]],
    },
  ];
  const channels = [
    { name: 'Telegram', href: telegramUrl, icon: Send },
    { name: 'YouTube', href: youtubeUrl, icon: Youtube },
    ...communityChannels.flatMap<{ name: string; href: string; icon: typeof Github }>(({ name, url }) => {
      if (name === 'LinkedIn') return [{ name, href: url, icon: Linkedin }];
      if (name === 'GitHub') return [{ name, href: url, icon: Github }];
      return [];
    }),
    { name: copy.rss, href: blogFeedPath, icon: Rss },
  ];

  return (
    <footer
      id="site-footer"
      lang={language}
      className="relative isolate border-t border-line bg-panel/70"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-brand/[0.065] to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/55 to-transparent" />
      <div className="mx-auto max-w-6xl px-5 pt-9 sm:px-8 sm:pt-12">
        <div className="grid gap-8 pb-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:gap-14 lg:pb-10">
          <div className="space-y-4">
            <a href={tr ? '/tr/' : '/'} className="inline-flex items-center gap-3 rounded-sm text-ink transition-colors hover:text-brand">
              <span className="grid h-12 w-12 place-items-center rounded-xl border border-brand/25 bg-canvas">
                <img src="/assets/gallipoli-mark-dark.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
              </span>
              <span className="font-mono text-lg font-bold tracking-widest">{copy.brand.toLocaleUpperCase(tr ? 'tr-TR' : 'en-US')}</span>
            </a>
            <p className="max-w-[34ch] text-sm leading-relaxed text-muted">{copy.description}</p>
          </div>

          <nav aria-label={copy.navigation} className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 sm:gap-x-6">
            {groups.map(({ title, links }) => (
              <div key={title} className="min-w-0">
                <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink">{title}</h2>
                <ul>
                  {links.map(([label, href]) => (
                    <li key={href}><a className={linkStyle} href={href}>{label}</a></li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 min-w-0 sm:col-span-1">
              <h2 className="mb-2 text-sm font-semibold tracking-wide text-ink">{copy.follow}</h2>
              <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-1">
                {channels.map(({ name, href, icon }) => (
                  <li key={href}>
                    <a href={href} className={linkStyle}
                      data-track={href === telegramUrl ? 'join_click' : undefined}
                      data-placement={href === telegramUrl ? 'footer' : undefined}>
                      {React.createElement(icon, { size: 15, 'aria-hidden': true, className: 'shrink-0 text-brand' })}
                      {name}
                      {href !== blogFeedPath && <ArrowUpRight size={12} aria-hidden="true" className="shrink-0 text-muted/80" />}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 border-t border-line py-3.5 text-xs text-muted sm:grid-cols-[1fr_auto_1fr]">
          <p>© {new Date().getUTCFullYear()} {copy.brand}</p>
          <p className="col-start-1 row-start-2 leading-relaxed sm:col-start-2 sm:row-start-1">
            {!tr && 'Supported by '}
            <a href="https://www.zeroknowledges.com/" className="rounded-sm font-medium text-brand hover:underline">
              Zero Knowledge Security
            </a>
            {tr && ' desteğiyle'}
          </p>
          <a href="#top" className="col-start-2 row-span-2 row-start-1 inline-flex min-h-10 items-center gap-2 justify-self-end rounded-md px-2 text-sm transition-colors hover:text-brand sm:col-start-3 sm:row-span-1">
            {copy.top} <ArrowUp aria-hidden="true" size={15} className="text-brand" />
          </a>
        </div>
      </div>
    </footer>
  );
}
