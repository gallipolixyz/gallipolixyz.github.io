import { recordApplication, trackingRequest } from './tracking.mjs';

const websiteOrigin = 'https://gallipoli.xyz';
const recipient = 'contact@gallipoli.xyz';
const applicationTypes = {
  career: 'Career Matching Program',
  guest: 'Guest speaker proposal',
};
const maxBodyBytes = 16_384;
const maxPdfBytes = 2 * 1024 * 1024;
const invalidPdf = 'Upload a PDF no larger than 2 MB.';

function field(form, key) {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

async function makeAttachment(form) {
  const files = form.getAll('cv');
  if (files.length === 0) return undefined;
  if (files.length !== 1 || typeof files[0] === 'string') throw new Error(invalidPdf);
  const file = files[0];
  if (!file.name && !file.size) return undefined;
  if (file.type !== 'application/pdf' || file.size > maxPdfBytes ||
      await file.slice(0, 5).text() !== '%PDF-') throw new Error(invalidPdf);
  return { content: await file.arrayBuffer(), filename: 'cv.pdf', type: 'application/pdf', disposition: 'attachment' };
}

function finish(request, code, error, reference) {
  const wantsJson = request.headers.get('Accept')?.includes('application/json');
  const headers = {
    'Access-Control-Allow-Origin': websiteOrigin,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: code, headers: {
      ...headers, 'Access-Control-Allow-Methods': 'POST, OPTIONS',
    } });
  }
  if (wantsJson) return Response.json({ ok: !error, ...(error ? { error } : {}), ...(reference ? { reference } : {}) }, { status: code, headers });
  const result = error ?? ('Your application was submitted.' + (reference
    ? ` Application number: ${reference}. Track your application at https://gallipoli.xyz/api/applications/account.`
    : ' You can return to gallipoli.xyz.'));
  return new Response(result, { status: code, headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } });
}

async function parseBody(request) {
  const contentType = request.headers.get('Content-Type') ?? '';
  const multipart = contentType.startsWith('multipart/form-data;');
  if ((!multipart && !contentType.startsWith('application/x-www-form-urlencoded')) || !request.body) return null;
  const limit = multipart ? maxPdfBytes + 32_768 : maxBodyBytes;
  if (Number(request.headers.get('Content-Length')) > limit) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
    const body = new Response(new Blob(chunks), { headers: { 'Content-Type': contentType } });
    return multipart ? await body.formData() : new URLSearchParams(await body.text());
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/applications/')) return trackingRequest(request, env, url);
    if (!['/applications', '/api/applications'].includes(url.pathname)) return finish(request, 404, 'Not found.');
    const track = url.origin === websiteOrigin && url.pathname === '/api/applications';
    if (url.pathname === '/api/applications' && (!track || !env.APPLICATIONS_DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET)) {
      return finish(request, 503, 'Application tracking is temporarily unavailable.');
    }
    if (request.headers.get('Origin') !== websiteOrigin) return finish(request, 403, 'Origin not allowed.');
    if (request.method === 'OPTIONS') return finish(request, 204);
    if (request.method !== 'POST') return finish(request, 405, 'Method not allowed.');

    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip) return finish(request, 403, 'Request source unavailable.');
    if (!(await env.APPLICANT_LIMIT.limit({ key: ip })).success) {
      return finish(request, 429, 'Too many attempts. Please wait a minute and try again.');
    }

    const form = await parseBody(request).catch(() => null);
    if (!form) return finish(request, 400, 'Could not read the form.');
    if (form.get('website_confirmation')) return finish(request, 400, 'Could not accept the form.');

    const type = field(form, 'application_type');
    const name = field(form, 'name');
    const email = field(form, 'email');
    const message = field(form, 'message');
    const portfolio = field(form, 'portfolio');

    if (!Object.hasOwn(applicationTypes, type) || !name || name.length > 100 ||
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || email.length > 254 ||
        !message || message.length > 2000 ||
        portfolio.length > 500 || (portfolio && URL.parse(portfolio)?.protocol !== 'https:')) {
      return finish(request, 400, 'Check the required fields and use an HTTPS portfolio link.');
    }
    let attachment;
    try {
      attachment = await makeAttachment(form);
    } catch {
      return finish(request, 400, invalidPdf);
    }
    if (!(await env.MAIL_LIMIT.limit({ key: 'applications' })).success) {
      return finish(request, 429, 'Applications are busy. Please try again in a minute.');
    }

    let reference;
    try {
      if (track) reference = await recordApplication(env.APPLICATIONS_DB, { type, name, email, message, portfolio });
    } catch {
      return finish(request, 503, 'We could not save your application. Try again or email the team.');
    }

    try {
      const result = await env.APPLICATION_EMAIL.send({
        from: env.APPLICATION_SENDER,
        to: recipient,
        ...(attachment ? { attachments: [attachment] } : {}),
        subject: `Gallipoli application · ${applicationTypes[type]}`,
        text: [...(reference ? [`Application number: ${reference}`] : []), `Name: ${name}`, `Email: ${email}`, ...(portfolio ? [`Portfolio: ${portfolio}`] : []), '', message].join('\n'),
      });
      if (!result.messageId) throw new Error('Email was not accepted');
    } catch {
      if (reference) {
        await env.APPLICATIONS_DB.prepare("UPDATE applications SET delivery = 'failed' WHERE id = ?")
          .bind(reference).run().catch(() => {});
      }
      return finish(request, 502, 'We could not deliver your application. Try again or email contact@gallipoli.xyz.');
    }
    if (reference) {
      try {
        await env.APPLICATIONS_DB.prepare("UPDATE applications SET delivery = 'sent' WHERE id = ?").bind(reference).run();
      } catch {
        return finish(request, 202, 'The team was notified. Contact the team if your submission does not appear yet.', reference);
      }
    }
    return finish(request, 200, undefined, reference);
  },
};
