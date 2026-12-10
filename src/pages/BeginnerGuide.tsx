import * as React from 'react';
import { beginnerGuide, beginnerGuideSections } from '../data/beginnerGuide';
import { telegramUrl } from '../data/communityChannels';

export function BeginnerGuideContent({ Link = 'a' }: {
  Link?: React.ComponentType<React.PropsWithChildren<{ href: string; className: string }>> | 'a';
}) {
  const linkStyle = 'underline decoration-custom-cyan/60 underline-offset-4 hover:text-custom-cyan';

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <h1 className="text-4xl font-bold text-custom-cyan sm:text-5xl">{beginnerGuide.title}</h1>
        <p className="text-lg">{beginnerGuide.description}</p>
      </header>
      <nav aria-label="Rehber bölümleri">
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {beginnerGuideSections.map(({ id, title }) => (
            <li key={id}><a href={`#${id}`} className={linkStyle}>{title}</a></li>
          ))}
        </ul>
      </nav>
      {beginnerGuideSections.map(({ id, title, introduction, exercise, resources }) => (
        <section key={id} id={id} className="scroll-mt-24 space-y-4 border-t border-custom-cyan/25 pt-8">
          <h2 className="text-2xl font-semibold text-custom-cyan sm:text-3xl">{title}</h2>
          <p>{introduction}</p>
          <ol className="list-decimal space-y-2 pl-6">
            {resources.map(({ title, path, author }) => (
              <li key={path}><Link href={path} className={linkStyle}>{title}</Link> <span className="text-white/75">· {author}</span></li>
            ))}
          </ol>
          <p><strong className="text-white">Kısa çalışma.</strong> {exercise}</p>
        </section>
      ))}
      <section className="space-y-4 border-t border-custom-cyan/25 pt-8">
        <h2 className="text-2xl font-semibold text-custom-cyan">Birlikte öğrenmeye devam edin</h2>
        <p>Gallipoli, gönüllü bir siber güvenlik topluluğudur. Takıldığınız bir konu için Telegram’da soru sorabilir veya etkinlik arşivinden bir oturum seçebilirsiniz.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          <li><a href={telegramUrl} className={linkStyle}>Telegram topluluğuna katılın</a></li>
          <li><Link href="/events/" className={linkStyle}>Etkinlik kayıtlarını inceleyin</Link></li>
          <li><Link href="/programs/" className={linkStyle}>Gallipoli programlarını görün</Link></li>
        </ul>
      </section>
    </article>
  );
}
