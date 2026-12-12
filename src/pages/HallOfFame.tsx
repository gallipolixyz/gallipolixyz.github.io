import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Github, Linkedin } from 'lucide-react';
import { teamEmailLink } from '../data/career';
import { githubContributionsUrl, githubProfileUrl, roleLabel } from '../data/gallipoliIds';
import {
  authorArticlesPath, hallOfFame, hallOfFameKinds, hallOfFameStats, securityReports,
  type ContributionKind, type HallOfFamePerson,
} from '../data/hallOfFame';
import { profilePath } from '../data/routes';
import type { SiteLanguage } from '../data/siteLanguage';
import { accentStyle, type Accent } from '../utils/accent';

const copy = {
  tr: {
    eyebrow: 'Gelibolu’ya emek verenler',
    title: 'Onur Listesi',
    intro: 'Gelibolu gönüllülerin emeğiyle büyüyor. Makale yazan, yayında bildiğini paylaşan, koda katkı veren, mentorluk yapan ve topluluğu ayakta tutan herkese teşekkür ederiz. Liste ilk katkı tarihine göre sıralı.',
    stats: ['kişi', 'makale', 'yayın', 'commit'],
    filter: 'Katkı türüne göre filtrele',
    all: 'Tümü',
    filters: { core: 'Çekirdek ekip', article: 'Yazarlar', talk: 'Konuşmacılar', code: 'Kod', mentor: 'Mentorlar', volunteer: 'Gönüllüler', security: 'Güvenlik' },
    badges: { core: 'çekirdek ekip', article: 'makale', talk: 'konuşma', code: 'kod', mentor: 'mentor', volunteer: 'gönüllü', security: 'güvenlik bildirimi' },
    contributions: 'Katkıları',
    talks: 'Konuşmaları',
    people: 'Katkı verenler',
    showing: (count: number) => `${count} kişi listeleniyor`,
    github: (name: string) => `${name} GitHub’da`,
    linkedin: (name: string) => `${name} LinkedIn’de`,
    securityTitle: 'Güvenlik bildirimleri',
    securityText: 'Gelibolu’nun sitelerinde ya da araçlarında bir güvenlik açığı bulup bize sorumlu biçimde bildirenleri burada anıyoruz.',
    securityEmpty: ['Liste henüz boş. Bir açık bulursan ', 'security.txt', '’deki adrese yaz, ilk sen ol.'],
    joinTitle: 'Listeye nasıl girilir?',
    joinText: 'Makale yazdığında, bir yayında konuştuğunda ya da GitHub’daki projelerimize katkı verdiğinde adın buraya kendiliğinden eklenir. Moderasyon, tasarım ya da yayın hazırlığı gibi iz bırakmayan emekleri pull request ile ekliyoruz.',
    contribute: 'Nasıl katkı verebileceğine bak',
    contributePath: '/topluluk/#contribute',
    optOut: ['Listede yer almak istemiyorsan ', 'bize yaz', ', adını çıkaralım.'],
    optOutSubject: 'Onur Listesi',
  },
  en: {
    eyebrow: 'The people behind Gallipoli',
    title: 'Hall of Fame',
    intro: 'Gallipoli grows through volunteers. Thank you to everyone who wrote an article, shared what they know in a live session, contributed code, mentored others or keeps the community running. People are listed by the date of their first contribution.',
    stats: ['people', 'articles', 'live sessions', 'commits'],
    filter: 'Filter by contribution',
    all: 'Everyone',
    filters: { core: 'Core team', article: 'Authors', talk: 'Speakers', code: 'Code', mentor: 'Mentors', volunteer: 'Volunteers', security: 'Security' },
    badges: { core: 'core team', article: 'articles', talk: 'talks', code: 'code', mentor: 'mentor', volunteer: 'volunteer', security: 'security report' },
    contributions: 'Contributions',
    talks: 'Talks',
    people: 'Contributors',
    showing: (count: number) => `Showing ${count} ${count === 1 ? 'person' : 'people'}`,
    github: (name: string) => `${name} on GitHub`,
    linkedin: (name: string) => `${name} on LinkedIn`,
    securityTitle: 'Security reports',
    securityText: 'We thank everyone who finds a vulnerability in Gallipoli’s sites or tools and reports it to us responsibly.',
    securityEmpty: ['The list is still empty. If you find something, write to the address in our ', 'security.txt', ' and be the first.'],
    joinTitle: 'How to get on the list',
    joinText: 'Write an article, speak in a live session or contribute to our projects on GitHub, and your name appears here automatically. Work that leaves no trace, such as moderation, design or event production, is added by pull request.',
    contribute: 'See how you can contribute',
    contributePath: '/community/#contribute',
    optOut: ['If you would rather not be listed, ', 'email us', ' and we will remove your name.'],
    optOutSubject: 'Hall of Fame',
  },
};

const kindAccent: Record<ContributionKind, Accent> = {
  core: 'cyan', article: 'violet', talk: 'amber', code: 'emerald', mentor: 'sky', volunteer: 'fuchsia', security: 'rose',
};
const filterOrder: ContributionKind[] = ['talk', 'article', 'code', 'mentor', 'core', 'volunteer', 'security'];
const badgeClass = 'inline-flex rounded-full border border-accent/40 px-2.5 py-0.5 font-mono text-[11px] text-accent';
const textLink = 'underline decoration-line underline-offset-4 hover:text-ink hover:decoration-brand';

function Badge({ kind, href, external, children }: React.PropsWithChildren<{ kind: ContributionKind; href?: string; external?: boolean }>) {
  const content = <span style={accentStyle(kindAccent[kind])} className={badgeClass}>{children}</span>;
  if (!href) return <li>{content}</li>;
  return <li>{external ? <a href={href} target="_blank" rel="noopener noreferrer" className="hover:opacity-80">{content}</a> : <Link to={href} className="hover:opacity-80">{content}</Link>}</li>;
}

function PersonCard({ person, language }: { person: HallOfFamePerson; language: SiteLanguage }) {
  const c = copy[language];
  const month = person.first
    ? new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(person.first))
    : undefined;
  return (
    <li id={person.id} className="flex scroll-mt-28 flex-col rounded-lg border border-line bg-panel p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="min-w-0 break-words font-semibold text-ink">
          {person.core ? <Link to={profilePath(person.core.username)} className={textLink}>{person.name}</Link> : person.name}
        </h3>
        {month && <time dateTime={person.first} className="shrink-0 font-mono text-xs text-muted">{month}</time>}
      </div>
      {person.core && <p className="mt-0.5 text-sm text-muted">{roleLabel(person.core.role, language)} · {person.core.gid}</p>}
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={c.contributions}>
        {person.core && <Badge kind="core" href={profilePath(person.core.username)}>{c.badges.core}</Badge>}
        {person.talks.length > 0 && <Badge kind="talk">{c.badges.talk}</Badge>}
        {person.articles && <Badge kind="article" href={authorArticlesPath(person.articles.author, language)}>{c.badges.article}</Badge>}
        {person.code && <Badge kind="code" href={githubContributionsUrl(person.code.login)} external>{c.badges.code}</Badge>}
        {person.mentor && <Badge kind="mentor">{c.badges.mentor}</Badge>}
        {person.volunteer && <Badge kind="volunteer">{c.badges.volunteer} · {person.volunteer[language]}</Badge>}
        {person.security.length > 0 && <Badge kind="security" href="#security">{c.badges.security}</Badge>}
      </ul>
      {person.talks.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm text-muted" aria-label={c.talks}>
          {person.talks.map((talk) => <li key={talk.path}><Link to={talk.path} className={textLink}>{talk.title}</Link></li>)}
        </ul>
      )}
      {(person.code || person.linkedin) && (
        <p className="mt-auto flex gap-3 pt-3 text-muted">
          {person.code && <a href={githubProfileUrl(person.code.login)} target="_blank" rel="noopener noreferrer" aria-label={c.github(person.name)} className="hover:text-ink"><Github size={16} aria-hidden="true" /></a>}
          {person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer" aria-label={c.linkedin(person.name)} className="hover:text-ink"><Linkedin size={16} aria-hidden="true" /></a>}
        </p>
      )}
    </li>
  );
}

export function HallOfFameContent({ language = 'en' }: { language?: SiteLanguage }) {
  const c = copy[language];
  const [filter, setFilter] = useState<ContributionKind | 'all'>('all');
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  const kinds = filterOrder.filter((kind) => hallOfFame.some((person) => hallOfFameKinds(person).includes(kind)));
  const shown = filter === 'all' ? hallOfFame : hallOfFame.filter((person) => hallOfFameKinds(person).includes(filter));
  const stats = [hallOfFameStats.people, hallOfFameStats.articles, hallOfFameStats.talks, hallOfFameStats.commits];

  return (
    <article lang={language} className="space-y-10">
      <header className="page-masthead space-y-4">
        <p className="font-mono text-sm text-brand">{c.eyebrow}</p>
        <h1 className="text-4xl font-bold text-ink sm:text-5xl">{c.title}</h1>
        <p className="max-w-3xl text-lg text-muted">{c.intro}</p>
        <dl className="flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-sm">
          {stats.map((value, index) => (
            <div key={c.stats[index]} className="flex items-baseline gap-2">
              <dt className="sr-only">{c.stats[index]}</dt>
              <dd className="text-2xl font-semibold text-ink">{value}</dd>
              <span aria-hidden="true" className="text-muted">{c.stats[index]}</span>
            </div>
          ))}
        </dl>
      </header>

      {interactive && (
        <div className="space-y-2">
          <div role="group" aria-label={c.filter} className="flex flex-wrap gap-2">
            {(['all', ...kinds] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                aria-pressed={filter === kind}
                onClick={() => setFilter(kind)}
                style={kind === 'all' ? undefined : accentStyle(kindAccent[kind])}
                className={`rounded-full border px-3 py-1.5 font-mono text-xs transition-colors ${filter === kind ? 'border-brand bg-brand/10 text-ink' : 'border-line text-muted hover:border-control hover:text-ink'}`}
              >
                {kind === 'all' ? c.all : c.filters[kind]}
              </button>
            ))}
          </div>
          <p role="status" className="font-mono text-xs text-muted">{c.showing(shown.length)}</p>
        </div>
      )}

      <ul aria-label={c.people} className="grid auto-rows-fr gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((person) => <PersonCard key={person.id} person={person} language={language} />)}
      </ul>

      <section id="security" aria-labelledby="hall-security" className="scroll-mt-28 space-y-3 border-t border-line pt-8">
        <h2 id="hall-security" className="text-2xl font-semibold text-ink">{c.securityTitle}</h2>
        <p className="max-w-3xl text-muted">{c.securityText}</p>
        {securityReports.length ? (
          <ul className="space-y-2">
            {securityReports.map((report) => (
              <li key={`${report.name}-${report.date}`}>
                <span className="font-semibold text-ink">{report.name}</span>{' '}
                <time dateTime={report.date} className="font-mono text-xs text-muted">{report.date}</time>
                <span className="block text-sm text-muted">{report.summary[language]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="max-w-3xl text-muted">
            {c.securityEmpty[0]}<a href="/.well-known/security.txt" className={`font-mono text-ink ${textLink}`}>{c.securityEmpty[1]}</a>{c.securityEmpty[2]}
          </p>
        )}
      </section>

      <section id="join" aria-labelledby="hall-join" className="scroll-mt-28 space-y-3 border-t border-line pt-8">
        <h2 id="hall-join" className="text-2xl font-semibold text-ink">{c.joinTitle}</h2>
        <p className="max-w-3xl text-muted">{c.joinText}</p>
        <p><Link to={c.contributePath} className={`text-ink ${textLink}`}>{c.contribute}</Link></p>
        <p className="max-w-3xl text-sm text-muted">
          {c.optOut[0]}<a href={teamEmailLink(c.optOutSubject)} className={`text-ink ${textLink}`}>{c.optOut[1]}</a>{c.optOut[2]}
        </p>
      </section>
    </article>
  );
}
