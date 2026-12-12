import React from 'react';
import { Brain, Heart, Shield, Target } from 'lucide-react';
import { accentStyle } from '../utils/accent';
import { aboutPaths, communityPurpose, communityTagline } from '../data/community';
import { telegramUrl } from '../data/communityChannels';
import { CommunityImpact } from './CommunityPaths';
import { TimelineSection } from './TimelineSection';

const videos = ['lz7nPJ_IEI0', 'Z5pL7hcot9A', 'j2o9rQrvgiM'];

export function About({ language = 'en' }: { language?: 'en' | 'tr' }): React.ReactElement {
  const tr = language === 'tr';
  const purpose = communityPurpose[language];
  const alternate = tr ? 'en' : 'tr';

  return (
    <div className="mx-auto max-w-6xl space-y-12 px-5 pb-12 sm:px-8">
      <header className="page-masthead space-y-4 text-left">
        <p lang="en" className="font-mono text-sm text-brand">{communityTagline}</p>
        <h1 className="text-4xl font-bold md:text-5xl">{tr ? 'Gelibolu hakkında' : 'About Gallipoli'}</h1>
        <p className="max-w-prose text-lg text-muted">
          {tr ? 'Bilgi paylaştıkça çoğalır. Gelibolu’da siber güvenliği beraber öğrenmemizin bir nedeni de bu.' : 'Knowledge grows when we share it. That’s one reason we learn cybersecurity together at Gallipoli.'}
        </p>
        <a className="text-brand underline" href={aboutPaths[alternate]} lang={alternate} hrefLang={alternate} data-site-language={alternate}>
          {tr ? 'Read this in English' : 'Türkçe oku'}
        </a>
      </header>

      <section id="mission" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">{purpose.heading}</h2>
        <p className="max-w-prose text-muted">{purpose.mission}</p>
        <p className="max-w-prose text-muted">{purpose.people}</p>
      </section>
      <section id="vision" className="scroll-mt-24 space-y-3">
        <h2 className="text-2xl font-semibold">{purpose.visionHeading}</h2>
        <p className="max-w-prose text-muted">{purpose.vision}</p>
        <p className="max-w-prose text-muted">
          {tr ? 'Bir sistemi kurcalarken sınırımız belli. Kendi sistemlerimizde ya da açıkça izin aldığımız yerlerde çalışıyoruz.' : 'Our curiosity has a clear boundary. We practice on systems we own or have permission to test.'}
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{tr ? 'Adımız nereden geliyor?' : 'Where our name comes from'}</h2>
        <p className="max-w-prose text-muted">
          {tr ? 'Adımızı, Gelibolu’nun tarihindeki dayanışmadan aldık. Bugün bu fikir bize şunu hatırlatıyor: Herkes aynı şeyi bilmek zorunda değil. Birimizin bildiği, öbürümüzün tam da ihtiyacı olan şey olabilir.' : 'We took our name from the solidarity we see in the history of Gallipoli. It reminds us that what one of us knows might be exactly what someone else needs.'}
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">{tr ? 'Gelibolu’yu konuklarımızdan dinle' : 'Hear from our guests'}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {videos.map((id, index) => (
            <iframe key={id} className="aspect-video w-full rounded-lg border border-line"
              src={`https://www.youtube-nocookie.com/embed/${id}?playsinline=1&rel=0`}
              title={tr ? `Gelibolu hakkında konuk görüşü ${index + 1}` : `Guest perspective on Gallipoli ${index + 1}`}
              loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ))}
        </div>
      </section>

      <section id="values" className="scroll-mt-24 space-y-4">
        <h2 className="text-2xl font-semibold">{tr ? 'Beraber çalışırken neye dikkat ediyoruz?' : 'How we work together'}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { Icon: Shield, accent: 'emerald', title: tr ? 'İzinle çalışırız' : 'Work with permission', text: tr ? 'Bir sistemi inceleyeceksek onu ya biz kurmuşuzdur ya da sahibinden izin almışızdır.' : 'When we test a system, we own it or have permission from its owner.' },
            { Icon: Brain, accent: 'amber', title: tr ? 'Bildiğimizi paylaşırız' : 'Share what we know', text: tr ? 'Bir şey öğrendiğimizde onu bir makalede, yayında ya da sohbette anlatırız.' : 'When we learn something, we talk it through in an article, a live session or the chat.' },
            { Icon: Target, accent: 'rose', title: tr ? 'Deneyerek öğreniriz' : 'Learn by trying', text: tr ? 'Bir fikri izinli bir ortamda dener, neyin işe yaradığını ve nerede takıldığımızı konuşuruz.' : 'We try ideas in authorized environments and share what worked and where we got stuck.' },
            { Icon: Heart, accent: 'fuchsia', title: tr ? 'Birbirimizi kollarız' : 'Look out for one another', text: tr ? 'İlk sorunu sormaya da yıllardır uğraştığın bir konuyu anlatmaya da gelebilirsin.' : 'Bring your first question or something you’ve been working on for years.' },
          ].map(({ Icon, accent, title, text }) => (
            <article key={title} style={accentStyle(accent as 'emerald' | 'amber' | 'rose' | 'fuchsia')} className="rounded-lg border border-line bg-panel p-5">
              <Icon className="mb-3 text-accent" aria-hidden="true" size={24} />
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <div id="impact" className="scroll-mt-24"><CommunityImpact language={language} showJoin={false} /></div>
      <TimelineSection language={language} />
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{tr ? 'Sohbette görüşürüz' : 'See you in the chat'}</h2>
        <p className="max-w-prose text-muted">
          {tr ? 'Aklına takılan bir şeyi sor, öğrendiğin bir şeyi anlat ya da önce sohbete bir göz at.' : 'Bring a question, share something you learned, or drop in and see what people are talking about.'}
        </p>
        <a href={telegramUrl} className="brand-action inline-flex rounded-lg px-4 py-2" data-track="join_click" data-placement="about">
          {tr ? 'Telegram’da bize katıl' : 'Come join us on Telegram'}
        </a>
      </section>
    </div>
  );
}
