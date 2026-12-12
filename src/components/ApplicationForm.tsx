import { sitePaths, type SiteLanguage } from '../data/siteLanguage';
import { contactEmail } from '../data/career';
import { recordEngagement } from '../hooks/useGoogleAnalytics';
import * as React from 'react';
import type { ApplicationType } from '../data/applicationEndpoint';

const fieldClass = 'w-full rounded-lg border border-control bg-canvas px-3 py-2 text-ink';
const applicationText = {
  career: { title: 'Career application', message: 'Tell us about your cybersecurity interests and career goals' },
  guest: { title: 'Guest speaker proposal', message: 'Tell us what you would like to present and who it would help' },
};

export function ApplicationForm({ endpoint, type, language = 'en' }: { endpoint: string; type: ApplicationType; language?: SiteLanguage }) {
  const id = React.useId();
  const inFlight = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState(false);
  const tracking = endpoint === 'https://gallipoli.xyz/api/applications';
  const tr = language === 'tr';
  const copy = tr
    ? type === 'career'
      ? { title: 'Kariyer başvurusu', message: 'Siber güvenlikte neyle ilgilendiğini ve bundan sonra ne yapmak istediğini anlat.' }
      : { title: 'Konuşma önerisi', message: 'Bizimle ne konuşmak isterdin? Aklındaki konuyu ve kimlerin ilgisini çekebileceğini yaz.' }
    : applicationText[type];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(false);
    setStatus('');
    const form = event.currentTarget;
    const body = new FormData(form);
    const cv = body.get('cv');
    if (cv instanceof File && cv.size > 2 * 1024 * 1024) {
      setError(true);
      setStatus(tr ? 'En fazla 2 MB boyutunda bir PDF seç.' : 'Choose a PDF no larger than 2 MB.');
      setPending(false);
      inFlight.current = false;
      return;
    }
    let requestBody: FormData | URLSearchParams = body;
    if (!(cv instanceof File) || !cv.size) {
      const fields = new URLSearchParams();
      for (const [name, value] of body) {
        if (typeof value === 'string') fields.append(name, value.trim());
      }
      requestBody = fields;
    }

    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: requestBody });
      const result = await response.json();
      if (response.status === 202 && result.reference) {
        recordEngagement('application_success', type);
        form.reset();
        setStatus(tr ? `Başvurun ekibe ulaştı. Başvurularım sayfasında henüz görünmüyorsa bize yaz. Başvuru numaran: ${result.reference}` : `${result.error} Application number: ${result.reference}`);
        return;
      }
      if (!response.ok || !result.ok) {
        setError(true);
        setStatus(response.status === 429
          ? (tr ? 'Çok sık deneme yaptın. Bir dakika bekleyip tekrar dene.' : 'Too many attempts. Please wait a minute and try again.')
          : (tr ? 'Başvuruyu gönderemedik. Alanları kontrol et ya da bize e-posta yaz.' : result.error ?? 'We could not submit your application. Check the form or email the team.'));
        return;
      }
      recordEngagement('application_success', type);
      form.reset();
      setStatus(result.reference
        ? (tr ? `Başvurunu aldık. Bu numarayı sakla: ${result.reference}` : `Application submitted. Save this application number: ${result.reference}`)
        : (tr ? 'Başvurunu aldık.' : 'Your application was submitted.'));
    } catch {
      setError(true);
      setStatus(tr ? 'Başvurunun ulaştığını doğrulayamadık. Tekrar dene ya da bize e-posta yaz.' : 'We could not confirm delivery. Try again or email the team.');
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form action={endpoint} method="post" encType="multipart/form-data" aria-label={copy.title} onSubmit={submit}
      className="mx-auto max-w-2xl space-y-4 rounded-lg border border-line bg-panel p-5 text-left text-ink">
      <input type="hidden" name="application_type" value={type} />
      <div hidden>
        <label htmlFor={`${id}-confirmation`}>Leave blank</label>
        <input id={`${id}-confirmation`} name="website_confirmation" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="block space-y-1">
        <span>{tr ? 'Adın' : 'Name'}</span>
        <input className={fieldClass} name="name" autoComplete="name" maxLength={100} required />
      </label>
      <label className="block space-y-1">
        <span>{tr ? 'E-posta adresin' : 'Email'}</span>
        <input className={fieldClass} name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      <label className="block space-y-1">
        <span>{tr ? 'Portföy ya da profil bağlantısı (isteğe bağlı)' : 'Portfolio or profile URL (optional)'}</span>
        <input className={fieldClass} name="portfolio" type="url" pattern="https://.+" maxLength={500} placeholder="https://" />
      </label>
      <label className="block space-y-1">
        <span>{copy.message}</span>
        <textarea className={fieldClass} name="message" rows={5} maxLength={2000} required />
      </label>
      <label className="block space-y-1">
        <span>{tr ? 'CV (isteğe bağlı, en fazla 2 MB PDF)' : `${type === 'career' ? 'CV' : 'CV or speaker résumé'} (optional, PDF up to 2 MB)`}</span>
        <input className={fieldClass} name="cv" type="file" accept=".pdf,application/pdf" />
      </label>
      <p className="text-sm text-white/85">{tr ? 'Bu bilgileri başvurunu okumak ve sana e-postayla dönmek için kullanıyoruz.' : 'Gallipoli uses these details to review your application and reply by email.'}</p>
      <button type="submit" disabled={pending}
        className="brand-action rounded px-4 py-2 disabled:opacity-70">
        {pending ? (tr ? 'Gönderiliyor…' : 'Sending…') : (tr ? 'Başvuruyu gönder' : 'Send application')}
      </button>
      <p className="text-sm text-muted"><a className="underline" href={`${sitePaths.contact[language]}#application-data`}>{tr ? 'Başvuru bilgilerini nasıl kullanıyoruz?' : 'How Gallipoli uses application information'}</a></p>
      {tracking && <p><a className="underline" href="/api/applications/account">{tr ? 'Başvurularımı gör' : 'View my applications'}</a></p>}
      {status && <p role={error ? 'alert' : 'status'}>{status}{error && <> <a className="underline" href={`mailto:${contactEmail}`}>{tr ? 'Bize e-posta yaz' : 'Email the team'}</a>.</>}</p>}
    </form>
  );
}
