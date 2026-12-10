const root = '/api/applications';
const origin = 'https://gallipoli.xyz';
const callback = origin + root + '/auth/callback';
const sessionCookie = '__Secure-gallipoli-app';
const stateCookie = '__Secure-gallipoli-oauth';
const statuses = {
  received: 'Received', in_review: 'In review',
  information_requested: 'More information requested', closed: 'Closed',
};
const headers = {
  'Cache-Control': 'private, no-store',
  'Content-Security-Policy': "default-src 'none'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

function html(value) {
  return String(value ?? '').replace(/[&<>"']/g, char =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function page(title, content, status = 200) {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${html(title)} | Gallipoli</title><main><p><a href="/contact/">Gallipoli</a></p><h1>${html(title)}</h1>${content}</main></html>`, {
    status, headers: { ...headers, 'Content-Type': 'text/html; charset=utf-8' },
  });
}

function cookie(name, value, maxAge) {
  return `${name}=${value}; Path=${root}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

function getCookie(request, name) {
  return request.headers.get('Cookie')?.split('; ').find(part => part.startsWith(name + '='))?.slice(name.length + 1);
}

function redirect(location, cookies = []) {
  const responseHeaders = new Headers({ ...headers, Location: location });
  for (const value of cookies) responseHeaders.append('Set-Cookie', value);
  return new Response(null, { status: 303, headers: responseHeaders });
}

function encode(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function randomToken() {
  return encode(crypto.getRandomValues(new Uint8Array(32)));
}

async function hash(value) {
  return encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));
}

async function startLogin(env) {
  const state = randomToken();
  const verifier = randomToken();
  const now = Date.now();
  await env.APPLICATIONS_DB.batch([
    env.APPLICATIONS_DB.prepare('DELETE FROM oauth_attempts WHERE expires_at < ?').bind(now),
    env.APPLICATIONS_DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now),
    env.APPLICATIONS_DB.prepare('INSERT INTO oauth_attempts VALUES (?, ?, ?)').bind(await hash(state), verifier, now + 600_000),
  ]);
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: callback, response_type: 'code', scope: 'openid email',
    state, code_challenge_method: 'S256', code_challenge: await hash(verifier),
  }).toString();
  return redirect(url.href, [cookie(stateCookie, state, 600)]);
}

async function completeLogin(request, env, url) {
  const state = getCookie(request, stateCookie);
  const code = url.searchParams.get('code');
  const fail = () => redirect(root + '/account?login=failed', [cookie(stateCookie, '', 0)]);
  if (!state || state !== url.searchParams.get('state') || !code) return fail();
  const attempt = await env.APPLICATIONS_DB.prepare(
    'DELETE FROM oauth_attempts WHERE state_hash = ? AND expires_at > ? RETURNING verifier',
  ).bind(await hash(state), Date.now()).first();
  if (!attempt) return fail();

  const tokenResult = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
      code_verifier: attempt.verifier, redirect_uri: callback, grant_type: 'authorization_code',
    }),
  });
  if (!tokenResult.ok) return fail();
  const token = (await tokenResult.json()).access_token;
  if (typeof token !== 'string' || !token) return fail();
  const profileResult = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!profileResult.ok) return fail();
  const profile = await profileResult.json();
  if (profile.email_verified !== true || typeof profile.email !== 'string' || typeof profile.sub !== 'string') return fail();
  const email = profile.email.toLowerCase();
  const emailDomain = email.split('@').at(-1);
  if (emailDomain !== 'gmail.com' && emailDomain !== profile.hd) return fail();
  const session = randomToken();
  await env.APPLICATIONS_DB.prepare('INSERT INTO sessions VALUES (?, ?, ?, ?)')
    .bind(await hash(session), profile.sub, email, Date.now() + 8 * 3_600_000).run();
  return redirect(root + '/account', [cookie(stateCookie, '', 0), cookie(sessionCookie, session, 28_800)]);
}

async function getSession(request, env) {
  const token = getCookie(request, sessionCookie);
  if (!token || !/^[\w-]{43}$/.test(token)) return null;
  return env.APPLICATIONS_DB.prepare(
    'SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?',
  ).bind(await hash(token), Date.now()).first();
}

function canReview(session, env) {
  return Boolean(env.APPLICATION_REVIEWER_SUBS?.split(',').map(value => value.trim()).includes(session.google_subject));
}

function details(app) {
  return `<h2>${app.type === 'career' ? 'Career application' : 'Guest speaker proposal'}</h2><p>Reference: <code>${html(app.id)}</code></p><p>Submitted: ${new Date(app.created_at).toISOString().slice(0, 10)}</p><p>Status: ${html(statuses[app.status])}</p>${app.result ? `<p>Update: ${html(app.result)}</p>` : ''}`;
}

async function account(env, session, url) {
  if (!session) {
    return page('My applications', `${url.searchParams.has('login') ? '<p>Sign-in could not be completed. Please try again.</p>' : ''}<p>Sign in with the Google account that uses your application email address.</p><form action="${root}/auth/start" method="post"><button>Continue with Google</button></form>`);
  }
  const { results } = await env.APPLICATIONS_DB.prepare(
    "SELECT id, type, status, result, created_at FROM applications WHERE owner_subject = ? AND delivery = 'sent' ORDER BY created_at DESC LIMIT 100",
  ).bind(session.google_subject).all();
  return page('My applications', `<p>Signed in as ${html(session.email)}</p><form action="${root}/auth/logout" method="post"><button>Sign out</button></form>${canReview(session, env) ? `<p><a href="${root}/review">Review applications</a></p>` : ''}${results.map(details).join('') || '<p>No linked applications yet.</p>'}<h2>Link an application</h2><form action="${root}/claim" method="post"><label>Application number <input name="reference" maxlength="43" required></label> <button>Link application</button></form>`);
}

async function readAction(request) {
  if (!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded')) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let body = '';
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return new URLSearchParams(body + decoder.decode());
      length += value.byteLength;
      if (length > 8192) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

async function claim(env, session, form) {
  const reference = form.get('reference')?.trim() ?? '';
  const row = /^[\w-]{43}$/.test(reference) && await env.APPLICATIONS_DB.prepare(
    "UPDATE applications SET owner_subject = ? WHERE id = ? AND applicant_email = ? AND delivery = 'sent' AND (owner_subject IS NULL OR owner_subject = ?) RETURNING id",
  ).bind(session.google_subject, reference, session.email, session.google_subject).first();
  return row ? redirect(root + '/account') : page('Application could not be linked',
    `<p>Check that the application number and signed-in email match the submission.</p><a href="${root}/account">Back to my applications</a>`, 404);
}

async function review(env) {
  const { results } = await env.APPLICATIONS_DB.prepare(
    "SELECT * FROM applications WHERE delivery = 'sent' ORDER BY created_at DESC LIMIT 50",
  ).all();
  return page('Review applications', `<p><a href="${root}/account">My applications</a></p>${results.map(app =>
    `<article>${details(app)}<p>${html(app.applicant_name)} (${html(app.applicant_email)})</p><p>${html(app.message)}</p><p>${html(app.portfolio)}</p><form action="${root}/review" method="post"><input type="hidden" name="reference" value="${html(app.id)}"><label>Status <select name="status">${Object.entries(statuses).map(([key, label]) => `<option value="${key}"${app.status === key ? ' selected' : ''}>${label}</option>`).join('')}</select></label> <label>Update visible to applicant <textarea name="result" maxlength="2000">${html(app.result)}</textarea></label> <button>Save update</button></form></article>`).join('') || '<p>No applications yet.</p>'}`);
}

export async function trackingRequest(request, env, url) {
  if (url.origin !== origin || !env.APPLICATIONS_DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return page('Application tracking unavailable', '<p>Please contact the Gallipoli team.</p>', 503);
  }
  const path = url.pathname;
  if (request.method === 'GET') {
    if (path === root + '/auth/callback') return completeLogin(request, env, url);
    if (path === root + '/account') return account(env, await getSession(request, env), url);
    if (path === root + '/review') {
      const session = await getSession(request, env);
      if (session && canReview(session, env)) return review(env);
      return page('Access denied', '<p>Review access is restricted.</p>', 403);
    }
  }
  if (request.method !== 'POST' || request.headers.get('Origin') !== origin) {
    return page('Access denied', '<p>Request could not be authorized.</p>', 403);
  }
  if (path === root + '/auth/start') {
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip || !(await env.APPLICANT_LIMIT.limit({ key: 'login:' + ip })).success) {
      return page('Try again later', '<p>Too many sign-in attempts.</p>', 429);
    }
    return startLogin(env);
  }
  const session = await getSession(request, env);
  if (!session) return redirect(root + '/account');
  if (path === root + '/auth/logout') {
    await env.APPLICATIONS_DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(session.token_hash).run();
    return redirect(root + '/account', [cookie(sessionCookie, '', 0)]);
  }
  const form = await readAction(request);
  if (!form) return page('Invalid request', '<p>Check your submission.</p>', 400);
  if (path === root + '/claim') return claim(env, session, form);
  if (path === root + '/review' && canReview(session, env)) {
    const status = form.get('status');
    const result = form.get('result')?.trim() ?? '';
    if (!Object.hasOwn(statuses, status) || result.length > 2000) {
      return page('Invalid update', '<p>Check the status and update text.</p>', 400);
    }
    await env.APPLICATIONS_DB.prepare(
      "UPDATE applications SET status = ?, result = ?, updated_at = ?, updated_by = ? WHERE id = ? AND delivery = 'sent'",
    ).bind(status, result, Date.now(), session.google_subject, form.get('reference')).run();
    return redirect(root + '/review');
  }
  return page('Access denied', '<p>Request could not be authorized.</p>', 403);
}

export async function recordApplication(db, fields) {
  const id = randomToken();
  const now = Date.now();
  await db.prepare(
    'INSERT INTO applications (id, type, applicant_email, applicant_name, message, portfolio, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
  ).bind(id, fields.type, fields.email.toLowerCase(), fields.name, fields.message, fields.portfolio, now, now).run();
  return id;
}
