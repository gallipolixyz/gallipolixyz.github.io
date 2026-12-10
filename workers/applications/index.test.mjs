import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './index.mjs';

const origin = 'https://gallipoli.xyz';
const endpoint = 'https://example.workers.dev/applications';
const sample = { application_type: 'career', name: 'Test Applicant', email: 'test@example.com', message: 'Testing the submission path' };

function envelope({ fields = sample, method = 'POST', source = origin, accept = 'application/json' } = {}) {
  return new Request(endpoint, { method, headers: { Origin: source, 'CF-Connecting-IP': '192.0.2.1', Accept: accept }, body: method === 'POST' ? new URLSearchParams(fields) : undefined });
}

function bindings() {
  const sent = [];
  return {
    sent,
    env: {
      APPLICATION_SENDER: 'test@example.com',
      APPLICATION_EMAIL: { send: async (message) => { sent.push(message); return { messageId: 'test-mail' }; } },
      APPLICANT_LIMIT: { limit: async () => ({ success: true }) },
      MAIL_LIMIT: { limit: async () => ({ success: true }) },
    },
  };
}

test('sends career and guest applications only to the configured mailbox', async () => {
  const { env, sent } = bindings();
  for (const application_type of ['career', 'guest']) {
    const response = await worker.fetch(envelope({ fields: { ...sample, application_type, to: 'other@example.com' } }), env);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin);
  }
  assert.equal(sent.length, 2);
  assert.ok(sent.every(({ to }) => to === 'contact@gallipoli.xyz'));
  assert.match(sent[1].subject, /Guest speaker proposal/);
});

test('accepts a native HTML submission and returns a readable result', async () => {
  const { env } = bindings();
  const response = await worker.fetch(envelope({ accept: 'text/html' }), env);
  assert.match(await response.text(), /Your application was submitted/);
});

test('rejects invalid input and rate-limited requests without sending mail', async () => {
  const { env, sent } = bindings();
  for (const fields of [
    { ...sample, email: 'invalid' },
    { ...sample, application_type: 'other' },
    { ...sample, website_confirmation: 'bot' },
    { ...sample, portfolio: 'javascript:alert(1)' },
    { ...sample, message: 'a'.repeat(20_000) },
  ]) assert.equal((await worker.fetch(envelope({ fields }), env)).status, 400);
  assert.equal((await worker.fetch(envelope({ source: 'https://example.com' }), env)).status, 403);
  env.APPLICANT_LIMIT.limit = async () => ({ success: false });
  assert.equal((await worker.fetch(envelope(), env)).status, 429);
  assert.equal(sent.length, 0);
});

test('does not report success when the mail service rejects delivery', async () => {
  const { env } = bindings();
  env.APPLICATION_EMAIL.send = async () => { throw new Error('Rejected'); };
  const response = await worker.fetch(envelope(), env);
  assert.equal(response.status, 502);
  assert.equal((await response.json()).ok, false);
});
