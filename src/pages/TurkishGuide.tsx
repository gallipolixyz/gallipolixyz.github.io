import { sitePaths } from '../data/siteLanguage';
import * as React from 'react';
import { turkishGuide, turkishGuideSections } from '../data/turkishGuide';
import { beginnerGuide, beginnerGuideSections } from '../data/beginnerGuide';
import { telegramUrl } from '../data/communityChannels';

export function TurkishGuideContent({ Link = 'a' }: {
  Link?: React.ComponentType<React.PropsWithChildren<{ href: string; className: string }>> | 'a';
}) {
  const linkStyle = 'underline decoration-brand/60 underline-offset-4 hover:text-brand';

  return (
    <article className="space-y-10">
      <header className="page-masthead space-y-4 text-left">
        <h1 className="text-4xl font-bold text-ink sm:text-5xl">{turkishGuide.title}</h1>
        <p className="max-w-2xl text-lg text-muted">{turkishGuide.description}</p>
        <p><a className={linkStyle} href={telegramUrl} data-track="join_click" data-placement="guide_intro">Takıldığın yeri Telegram’da sor</a></p>
      </header>
      <p><a className={linkStyle} lang="en" href={beginnerGuide.path} data-site-language="en">Full English beginner guide</a></p>
      <nav id="guide-contents" className="scroll-mt-24" aria-label="Rehber bölümleri">
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {turkishGuideSections.map(({ id, title }) => (
            <li key={id}><a href={`#${id}`} className={linkStyle}>{title}</a></li>
          ))}
        </ul>
      </nav>
      {turkishGuideSections.map(({ id, title, introduction, exercise, resources }) => (
        <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 space-y-4 border-t border-line pt-8">
          <h2 id={`${id}-title`} className="scroll-mt-24 text-2xl font-semibold text-ink sm:text-3xl">{title}</h2>
          <p>{introduction}</p>
          <ol className="list-decimal space-y-2 pl-6">
            {resources.map(({ title, path, author }) => (
              <li key={path}><Link href={path} className={linkStyle} data-track="guide_start" data-placement="resource">{title}</Link> <span className="text-white/75">· {author}</span></li>
            ))}
          </ol>
          <p><strong className="text-ink">Kısa çalışma.</strong> {exercise}</p>
        </section>
      ))}
      <section className="space-y-4 border-t border-line pt-8">
        <h2 className="text-2xl font-semibold text-ink">Birlikte öğrenmeye devam edin</h2>
        <p>Gelibolu’da beraber öğreniyoruz. Aklına takılan bir şeyi Telegram’da sorabilir ya da kaçırdığın bir yayının kaydını izleyebilirsin.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          <li><a href={telegramUrl} className={linkStyle} data-track="join_click" data-placement="guide">Telegram topluluğuna katılın</a></li>
          <li><Link href={sitePaths.events.tr} className={linkStyle}>Etkinlik kayıtlarını inceleyin</Link></li>
          <li><Link href={sitePaths.programs.tr} className={linkStyle}>Gelibolu’nun programlarına göz at</Link></li>
        </ul>
      </section>
      <details open className="rounded-lg border border-line p-4" lang="en">
        <summary>English module links from the previous address</summary>
        {[...beginnerGuideSections.filter(({id}) => !turkishGuideSections.some(section => section.id === id)), {id:'study-plan',title:'Four-week plan'}, {id:'capstone',title:'Capstone investigation'}, {id:'global-courses',title:'Global beginner courses'}].map(({id,title}) => (
          <p key={id} id={id} className="mt-2 scroll-mt-24"><a id={`${id}-title`} className={`scroll-mt-24 ${linkStyle}`} href={`${beginnerGuide.path}#${id}`} data-site-language="en">{title}</a></p>
        ))}
      </details>
    </article>
  );
}
