import { Link } from 'react-router-dom';
import { ApplicationForm } from './ApplicationForm';
import { applicationEndpoint } from '../data/applicationConfig';
import { careerApplicationLink, careerInquiryLink, contactEmail } from '../data/career';
import { sitePaths, type SiteLanguage } from '../data/siteLanguage';

export function Career({ language = 'en' }: { language?: SiteLanguage }) {
  const tr = language === 'tr';
  return (
    <div className="mx-auto max-w-5xl space-y-5 border-t border-line px-5 py-12 sm:px-8">
      <h2 className="text-3xl font-semibold">{tr ? 'Kariyer eşleştirme programı' : 'Career Matching Program'}</h2>
      <p className="max-w-prose text-muted">
        {tr ? 'Siber güvenlikte iş arıyorsan bize neler yaptığını ve sırada ne yapmak istediğini anlat. O alanda ekip kuran bir şirketle tanışmana yardımcı olabiliriz.' : 'Looking for cybersecurity work? Tell us what you’ve done and what you’d like to do next. We may be able to introduce you to a company building a team in that area.'}
      </p>
      <h3 className="text-lg font-semibold">{tr ? 'Başvurunca ne oluyor?' : 'What happens after you apply?'}</h3>
      <ol className="list-decimal space-y-2 pl-6 text-muted">
        <li>{tr ? 'Ekibimiz başvurunu okur.' : 'The Gallipoli team reads your application.'}</li>
        <li>{tr ? 'Uygun bir rol bulursak sana e-postayla ulaşırız.' : 'If we find a role that might fit, we’ll email you.'}</li>
        <li>{tr ? 'İşe alım görüşmeleri doğrudan şirketle devam eder.' : 'From there, you speak directly with the company.'}</li>
      </ol>
      <p className="text-sm text-muted">{tr ? 'Eşleşme, açık pozisyonlara bağlı.' : 'Matching depends on which roles are open.'}</p>
      {applicationEndpoint ? <ApplicationForm endpoint={applicationEndpoint} type="career" language={language} />
        : <a className="brand-action inline-flex rounded-lg px-4 py-2" href={tr ? `mailto:${contactEmail}?subject=Gelibolu%20kariyer%20başvurusu` : careerApplicationLink}>{tr ? 'Başvuruna e-postayla başla' : 'Start application by email'}</a>}
      <p className="flex flex-wrap gap-4 text-sm">
        <a className="text-brand underline" href={careerInquiryLink}>{tr ? 'Başvuruyla ilgili bize yaz' : 'Email the team about applying'}</a>
        <Link className="text-brand underline" to={tr ? '/topluluk/' : '/community/'}>{tr ? 'Topluluğu tanı' : 'Meet the community'}</Link>
        <Link className="text-brand underline" to={`${sitePaths.contact[language]}#career`}>{tr ? 'Kariyer iletişimi' : 'Career contact'}</Link>
      </p>
    </div>
  );
}
