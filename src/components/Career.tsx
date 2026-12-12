import React from 'react';
import { Link } from 'react-router-dom';
import { ApplicationForm } from './ApplicationForm';
import { careerApplicationLink, careerInquiryLink, contactEmail } from '../data/career';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';

export function Career({ language = 'en', endpoint }: { language?: SiteLanguage; endpoint?: string }): React.ReactElement {
  const tr = language === 'tr';
  return (
    <div className="mx-auto max-w-5xl space-y-5 border-t border-line px-5 py-12 sm:px-8">
      <h2 className="text-3xl font-semibold">{tr ? 'Kariyer Eşleştirme Programı' : 'Career Matching Program'}</h2>
      <p className="max-w-prose text-muted">
        {tr ? 'Siber güvenlikte iş arıyorsan bize neler yaptığını ve sırada ne yapmak istediğini anlat. O alanda ekip kuran bir şirketle tanışmana yardımcı olabiliriz.' : 'Looking for cybersecurity work? Tell us what you’ve done and what you’d like to do next. We may be able to introduce you to a company building a team in that area.'}
      </p>
      <section className="space-y-3">
        <h3 className="text-lg font-semibold">{tr ? 'Başvuruda neler anlatabilirsin?' : 'What to share in your application'}</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            tr ? ['CV ekleyebilirsin', 'İstersen geçmişini daha iyi tanımamız için güncel CV’ni paylaş.'] : ['Optional CV', 'Share a recent CV if you’d like us to have more context.'],
            tr ? ['Kısa bir başvuru yeter', 'Formdaki birkaç soruya kendi cümlelerinle cevap ver.'] : ['A short application', 'Answer a few questions in your own words.'],
            tr ? ['Sırada ne yapmak istiyorsun?', 'İlgi alanlarını, deneyimini ve öğrenmek istediğin konuları anlat.'] : ['What you want to do next', 'Tell us about your interests, experience and what you want to learn.'],
            tr ? ['Birbirine uyan beklentiler', 'Teknik becerilerin yanında, nasıl bir iş ve ekip aradığına da bakıyoruz.'] : ['What makes a good fit', 'Alongside technical skills, we look at the kind of work and team you’re looking for.'],
          ].map(([title, text]) => <div key={title} className="rounded-lg border border-line bg-panel p-4">
            <h4 className="font-semibold">{title}</h4>
            <p className="mt-2 text-sm text-muted">{text}</p>
          </div>)}
        </div>
      </section>
      <h3 className="text-lg font-semibold">{tr ? 'Başvurunca ne oluyor?' : 'What happens after you apply?'}</h3>
      <ol className="list-decimal space-y-2 pl-6 text-muted">
        <li>{tr ? 'Ekibimiz başvurunu okur.' : 'The Gallipoli team reads your application.'}</li>
        <li>{tr ? 'Uygun bir rol bulursak sana e-postayla ulaşırız.' : 'If we find a role that might fit, we’ll email you.'}</li>
        <li>{tr ? 'İşe alım görüşmeleri doğrudan şirketle devam eder.' : 'From there, you speak directly with the company.'}</li>
      </ol>
      <p className="text-sm text-muted">{tr ? 'Eşleşme, açık pozisyonlara bağlı.' : 'Matching depends on which roles are open.'}</p>
      {endpoint ? <ApplicationForm endpoint={endpoint} type="career" language={language} />
        : <a className="brand-action inline-flex rounded-lg px-4 py-2" href={tr ? `mailto:${contactEmail}?subject=Gelibolu%20kariyer%20başvurusu` : careerApplicationLink}>{tr ? 'Başvuruna e-postayla başla' : 'Start application by email'}</a>}
      <p className="flex flex-wrap gap-4 text-sm">
        <a className="text-brand underline" href={careerInquiryLink}>{tr ? 'Başvuruyla ilgili bize yaz' : 'Email the team about applying'}</a>
        <Link className="text-brand underline" to={tr ? '/topluluk/' : '/community/'}>{tr ? 'Topluluğu tanı' : 'Meet the community'}</Link>
        <Link className="text-brand underline" to={`${sitePaths.contact[language]}#career`}>{tr ? 'Kariyer için bize ulaş' : 'Career contact'}</Link>
      </p>
    </div>
  );
}
