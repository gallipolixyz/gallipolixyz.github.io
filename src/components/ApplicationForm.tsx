import * as React from 'react';
import type { ApplicationType } from '../data/applicationEndpoint';

const fieldClass = 'w-full rounded-lg border border-custom-cyan/40 bg-black px-3 py-2 text-white';
const applicationText = {
  career: { title: 'Career application', message: 'Tell us about your cybersecurity interests and career goals' },
  guest: { title: 'Guest speaker proposal', message: 'Tell us what you would like to present and who it would help' },
};

export function ApplicationForm({ endpoint, type }: { endpoint: string; type: ApplicationType }) {
  const id = React.useId();
  const inFlight = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [error, setError] = React.useState(false);
  const copy = applicationText[type];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(false);
    setStatus('');
    const form = event.currentTarget;
    const body = new URLSearchParams();
    for (const [name, value] of new FormData(form)) {
      if (typeof value === 'string') body.append(name, value.trim());
    }

    try {
      const response = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body });
      if (!response.ok || !(await response.json()).ok) {
        setError(true);
        setStatus(response.status === 429
          ? 'Too many attempts. Please wait a minute and try again.'
          : 'We could not submit your application. Check the form or email the team.');
        return;
      }
      form.reset();
      setStatus('Your application was submitted.');
    } catch {
      setError(true);
      setStatus('We could not confirm delivery. Try again or email the team.');
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <form action={endpoint} method="post" aria-label={copy.title} onSubmit={submit}
      className="mx-auto max-w-2xl space-y-4 rounded-lg border border-custom-cyan/30 p-5 text-left text-white">
      <input type="hidden" name="application_type" value={type} />
      <div hidden>
        <label htmlFor={`${id}-confirmation`}>Leave blank</label>
        <input id={`${id}-confirmation`} name="website_confirmation" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="block space-y-1">
        <span>Name</span>
        <input className={fieldClass} name="name" autoComplete="name" maxLength={100} required />
      </label>
      <label className="block space-y-1">
        <span>Email</span>
        <input className={fieldClass} name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>
      <label className="block space-y-1">
        <span>Portfolio or profile URL (optional)</span>
        <input className={fieldClass} name="portfolio" type="url" pattern="https://.+" maxLength={500} placeholder="https://" />
      </label>
      <label className="block space-y-1">
        <span>{copy.message}</span>
        <textarea className={fieldClass} name="message" rows={5} maxLength={2000} required />
      </label>
      <p className="text-sm text-white/85">Gallipoli uses these details to review your application and reply by email.</p>
      <button type="submit" disabled={pending}
        className="rounded border border-custom-cyan bg-custom-cyan/15 px-4 py-2 text-white disabled:opacity-70">
        {pending ? 'Sending…' : 'Send application'}
      </button>
      {status && <p role={error ? 'alert' : 'status'}>{status}</p>}
    </form>
  );
}
