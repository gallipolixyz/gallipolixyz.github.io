const websiteOrigin = 'https://gallipoli.xyz';
const recipient = 'contact@gallipoli.xyz';
const applicationTypes = {
  career: 'Career Matching Program',
  guest: 'Guest speaker proposal',
};
const maxBodyBytes = 16_384;

function finish(request, code, error) {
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
  if (wantsJson) return Response.json({ ok: !error, ...(error ? { error } : {}) }, { status: code, headers });
  const result = error ?? 'Your application was submitted. You can return to gallipoli.xyz.';
  return new Response(result, { status: code, headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } });
}

async function parseBody(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded') || !request.body) {
    return null;
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let length = 0;
  let body = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
    return new URLSearchParams(body + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/applications') return finish(request, 404, 'Not found.');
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

    const type = form.get('application_type');
    const name = form.get('name')?.trim() ?? '';
    const email = form.get('email')?.trim() ?? '';
    const message = form.get('message')?.trim() ?? '';
    const portfolio = form.get('portfolio')?.trim() ?? '';

    if (!Object.hasOwn(applicationTypes, type) || !name || name.length > 100 ||
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || email.length > 254 ||
        !message || message.length > 2000 ||
        portfolio.length > 500 || (portfolio && URL.parse(portfolio)?.protocol !== 'https:')) {
      return finish(request, 400, 'Check the required fields and use an HTTPS portfolio link.');
    }
    if (!(await env.MAIL_LIMIT.limit({ key: 'applications' })).success) {
      return finish(request, 429, 'Applications are busy. Please try again in a minute.');
    }

    try {
      const result = await env.APPLICATION_EMAIL.send({
        from: env.APPLICATION_SENDER,
        to: recipient,
        subject: `Gallipoli application · ${applicationTypes[type]}`,
        text: [`Name: ${name}`, `Email: ${email}`, ...(portfolio ? [`Portfolio: ${portfolio}`] : []), '', message].join('\n'),
      });
      if (!result.messageId) throw new Error('Email was not accepted');
      return finish(request, 200);
    } catch {
      return finish(request, 502, 'We could not deliver your application. Try again or email contact@gallipoli.xyz.');
    }
  },
};
