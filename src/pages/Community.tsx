import { sitePaths } from '../data/siteLanguage';
import { communityPurpose } from '../data/community';
import React from 'react';

import { telegramUrl, youtubeUrl } from '../data/communityChannels';
import { teamEmailLink } from '../data/career';
import { turkishGuide } from '../data/turkishGuide';
import { beginnerGuide } from '../data/beginnerGuide';
import { hallOfFamePaths } from '../data/routes';

const github = 'https://github.com/gallipolixyz';
const email = teamEmailLink();

const copy = {
  tr: {
    title: 'Gelibolu’da sana da yer var.',
    intro: 'Siber güvenliğe yeni sardıysan da yıllardır bu işin içindeysen de hoş geldin. Aklına takılan bir şeyi sorabilir, öğrendiğin bir şeyi paylaşabilir ya da önce sohbete bir göz atabilirsin. Merak etme, hepimiz bir ara soruyu yazıp “Gönder”e basmadan önce ekrana bakakaldık :)',
    join: 'Telegram’da bize katıl',
    steps: 'İlk hafta',
    first: 'Aşağıdaki topluluk kurallarını oku. İstersen kendini ve ilgilendiğin bir konuyu tanıt.',
    second: 'Başlangıç rehberinden bir konu seç veya bir etkinlik kaydı izle.',
    third: 'Takıldığın bir noktayı ya da öğrendiğin bir şeyi Telegram’da paylaş.',
    videos: 'YouTube kayıtları',
    contribute: 'Bize nasıl destek olabilirsin?',
    thanks: ['Katkı veren herkesi ', 'Onur Listesi', '’nde anıyoruz.'],
    opportunities: [
      ['Makale öner', 'Araştırırken öğrendiğin bir şey varsa bize anlat. Aklında sadece bir konu varsa oradan da başlayabiliriz.', teamEmailLink('Gelibolu makale önerisi'), 'article'],
      ['Bizimle ne konuşmak isterdin?', 'Yeni öğrendiğin bir şey ya da uzun zamandır kafana takılan bir konu varsa bize anlat. Aklında bir fikir olması yeter.', `${sitePaths.contact.tr}#guest`, 'guest'],
      ['Projelerimize katkı ver', 'GitHub’da üzerinde çalıştığımız işlere bak. Eksik gördüğün ya da beraber geliştirmek istediğin bir şey olursa bize yaz.', github, 'github'],
      ['Bize destek olmak ister misin?', 'Bir yazıyı beraber gözden geçirebilir, yayın hazırlığına yardım edebilir ya da sohbete yeni gelenlere merhaba diyebilirsin. Hangisi sana yakınsa oradan başlayalım.', teamEmailLink('Gelibolu gönüllülük'), 'volunteer'],
    ],
    guidelines: 'Topluluk kuralları',
    respect: 'Farklı deneyim seviyelerine saygı göster. Taciz, ayrımcılık ve kişisel bilgilerin izinsiz paylaşımından kaçın.',
    practice: 'Uygulamalı çalışmaları kendi sistemlerinde veya izinli eğitim ortamlarında yap.',
    report: 'Bir sorun yaşarsan ilgili mesajın bağlantısıyla topluluk ekibine yaz.',
    reportLabel: 'Ekibe e-posta gönder',
    alternate: 'Read this in English',
  },
  en: {
    title: 'There’s a place for you at Gallipoli.',
    intro: 'Whether you’re just getting into cybersecurity or you’ve been at it for years, welcome. Ask what’s on your mind, share something you’ve learned, or just drop in and see what people are talking about. We’ve all typed out a question and stared at the Send button for a minute :)',
    join: 'Join the Telegram group',
    steps: 'Your first week',
    first: 'Read the community guidelines below. If you like, introduce yourself and mention a topic you care about.',
    second: 'Pick a topic from the beginner guide or watch an event recording.',
    third: 'Share a question or something you learned in the Telegram group.',
    videos: 'YouTube recordings',
    contribute: 'How can you help?',
    thanks: ['We thank everyone who contributes in our ', 'Hall of Fame', '.'],
    opportunities: [
      ['Pitch an article', 'Found something worth sharing while working through a problem? Bring us the idea, even if you haven’t written it yet.', teamEmailLink('Gallipoli article pitch'), 'article'],
      ['What would you like to talk about?', 'Tell us about something you’ve just learned or a question you keep coming back to. An idea is enough to get started.', `${sitePaths.contact.en}#guest`, 'guest'],
      ['Contribute to a project', 'See what we’re building on GitHub. If you spot something we could improve together, tell us.', github, 'github'],
      ['Want to lend a hand?', 'You could read a draft with us, help set up a live session or say hello to someone new in the chat. Start wherever you feel at home.', teamEmailLink('Gallipoli volunteering'), 'volunteer'],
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
          <a href={language === 'tr' ? '/community/' : '/topluluk/'} hrefLang={language === 'tr' ? 'en' : 'tr'} data-site-language={language === 'tr' ? 'en' : 'tr'} lang={language === 'tr' ? 'en' : 'tr'} className="text-brand underline">{c.alternate}</a>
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
        <p className="mt-4 text-sm text-muted">{c.thanks[0]}<a href={hallOfFamePaths[language]} className="text-brand underline">{c.thanks[1]}</a>{c.thanks[2]}</p>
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
