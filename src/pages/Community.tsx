import { communityPurpose } from '../data/community';
import React from 'react';

import { telegramUrl, youtubeUrl } from '../data/communityChannels';
import { contactEmail } from '../data/career';
import { turkishGuide } from '../data/turkishGuide';
import { beginnerGuide } from '../data/beginnerGuide';

const guest = '/contact/#guest';
const github = 'https://github.com/gallipolixyz';
const email = `mailto:${contactEmail}`;
const proposal = (subject: string) => `${email}?subject=${encodeURIComponent(subject)}`;

const copy = {
  tr: {
    title: 'Gelibolu’ya gel',
    intro: 'Siber güvenliğe yeni sardıysan da yıllardır bu işin içindeysen de gel. Telegram’da bir soru sor, takip ettiğin bir gelişmeyi paylaş ya da önce sohbete bir göz at.',
    join: 'Telegram’da bize katıl',
    steps: 'İlk hafta',
    first: 'Aşağıdaki topluluk kurallarını oku. İstersen kendini ve ilgilendiğin bir konuyu tanıt.',
    second: 'Başlangıç rehberinden bir konu seç veya bir etkinlik kaydı izle.',
    third: 'Takıldığın bir noktayı ya da öğrendiğin bir şeyi Telegram’da paylaş.',
    videos: 'YouTube kayıtları',
    contribute: 'Katkı yolları',
    opportunities: [
      ['Makale öner', 'Bir konu ve kime fayda sağlayacağını yaz.', proposal('Gelibolu makale önerisi'), 'article'],
      ['Konuşma öner', 'Konunu, hedef kitleni ve yayın biçimini paylaş.', guest, 'guest'],
      ['Projeye katkı ver', 'Açık kaynak depolarını incele ve bir iyileştirme öner.', github, 'github'],
      ['Gönüllü ol', 'Editörlük, etkinlik veya topluluk desteğinde ilgilendiğin alanı paylaş.', proposal('Gelibolu gönüllülük'), 'volunteer'],
    ],
    guidelines: 'Topluluk kuralları',
    respect: 'Farklı deneyim seviyelerine saygı göster. Taciz, ayrımcılık ve kişisel bilgilerin izinsiz paylaşımından kaçın.',
    practice: 'Uygulamalı çalışmaları kendi sistemlerinde veya izinli eğitim ortamlarında yap.',
    report: 'Bir sorun yaşarsan ilgili mesajın bağlantısıyla topluluk ekibine yaz.',
    reportLabel: 'Ekibe e-posta gönder',
    alternate: 'Read this in English',
  },
  en: {
    title: 'Join the Gallipoli community',
    intro: 'We are a volunteer learning community for cybersecurity newcomers and experienced practitioners. Join us on Telegram to ask questions, get event announcements and share what you learn.',
    join: 'Join the Telegram group',
    steps: 'Your first week',
    first: 'Read the community guidelines below. If you like, introduce yourself and mention a topic you care about.',
    second: 'Pick a topic from the beginner guide or watch an event recording.',
    third: 'Share a question or something you learned in the Telegram group.',
    videos: 'YouTube recordings',
    contribute: 'Ways to contribute',
    opportunities: [
      ['Pitch an article', 'Tell us your topic and who it would help.', proposal('Gallipoli article pitch'), 'article'],
      ['Propose a talk', 'Share your topic, audience and preferred format.', guest, 'guest'],
      ['Contribute to a project', 'Explore the open-source repositories and suggest an improvement.', github, 'github'],
      ['Volunteer', 'Tell us how you would like to help with editing, events or the community.', proposal('Gallipoli volunteering'), 'volunteer'],
    ],
    guidelines: 'Community guidelines',
    respect: 'Respect people at every experience level. Avoid harassment, discrimination and sharing personal information without permission.',
    practice: 'Practice on systems you own or in training environments where you have permission.',
    report: 'If something goes wrong, email the community team with a link to the relevant message.',
    reportLabel: 'Email the team',
    alternate: 'Türkçe oku',
  },
};

export function CommunityContent({ language = 'en' }: { language?: 'en' | 'tr' }): React.ReactElement {
  const c = copy[language];
  const purpose = communityPurpose[language];
  const guide = language === 'tr' ? turkishGuide : beginnerGuide;
  return (
    <div className="space-y-12">
      <header className="page-masthead space-y-4 text-left">
        <h1 className="text-4xl font-bold">{c.title}</h1>
        <p className="max-w-2xl text-muted">{c.intro}</p>
        <div className="flex flex-wrap items-center gap-4">
          <a href={telegramUrl} className="brand-action inline-flex rounded-lg px-4 py-3" data-track="join_click" data-placement="community">{c.join}</a>
          <a href={language === 'tr' ? '/community/' : '/topluluk/'} hrefLang={language === 'tr' ? 'en' : 'tr'} lang={language === 'tr' ? 'en' : 'tr'} className="text-brand underline">{c.alternate}</a>
        </div>
      </header>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">{purpose.heading}</h2>
        <p className="max-w-prose text-muted">{purpose.mission}</p>
        <p className="max-w-prose text-muted">{purpose.people}</p>
        <h3 className="pt-3 text-xl font-semibold">{purpose.visionHeading}</h3>
        <p className="max-w-prose text-muted">{purpose.vision}</p>
      </section>
      <section>
        <h2 className="mb-3 text-2xl font-semibold">{c.steps}</h2>
        <ol className="list-decimal space-y-2 pl-6 text-muted">
          <li>{c.first}</li><li>{c.second}</li><li>{c.third}</li>
        </ol>
        <p className="mt-4 flex flex-wrap gap-4">
          <a className="text-brand underline" href={guide.path} data-track="guide_start" data-placement="community">{guide.title}</a>
          <a className="text-brand underline" href={youtubeUrl}>{c.videos}</a>
        </p>
      </section>
      <section id="contribute" className="scroll-mt-24">
        <h2 className="mb-3 text-2xl font-semibold">{c.contribute}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {c.opportunities.map(([title, description, href, placement]) => (
            <section key={title} className="rounded-lg border border-line bg-panel p-4">
              <h3 className="font-semibold"><a href={href} className="text-brand underline" data-track="contribution_start" data-placement={placement}>{title}</a></h3>
              <p className="mt-2 text-sm text-muted">{description}</p>
            </section>
          ))}
        </div>
      </section>
      <section id="guidelines" className="scroll-mt-24">
        <h2 className="mb-3 text-2xl font-semibold">{c.guidelines}</h2>
        <ul className="list-disc space-y-2 pl-6 text-muted">
          <li>{c.respect}</li><li>{c.practice}</li><li>{c.report}</li>
        </ul>
        <a href={email} className="mt-4 inline-block text-brand underline">{c.reportLabel}</a>
      </section>
    </div>
  );
}
