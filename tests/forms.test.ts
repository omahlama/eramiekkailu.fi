import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { site } from '../src/config';
import { composeEmail } from '../src/lib/forms/email';
import { verifyTurnstile } from '../src/lib/forms/turnstile';
import { validateSubmission } from '../src/lib/forms/validate';

const formData = (fields: Record<string, string | string[]>) => {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const v of [value].flat()) data.append(name, v);
  }
  return data;
};

const corporate = {
  form: 'corporate',
  lang: 'en',
  name: 'Ada Lovelace',
  organisation: 'Analytical Engines Ltd',
  email: 'ada@example.com',
  occasion: 'Team day',
  groupSize: '8',
  message: 'Line one\r\nLine two',
};

describe('validateSubmission', () => {
  it('accepts a corporate request and lists filled fields in order with Finnish labels', () => {
    const result = validateSubmission(formData(corporate));
    expect(result).toEqual({
      ok: true,
      form: 'corporate',
      lang: 'en',
      email: 'ada@example.com',
      entries: [
        ['Nimi', 'Ada Lovelace'],
        ['Yritys', 'Analytical Engines Ltd'],
        ['Sähköposti', 'ada@example.com'],
        ['Tilaisuus', 'Team day'],
        ['Ryhmän koko', '8'],
        ['Viesti', 'Line one\nLine two'],
      ],
    });
  });

  it('joins the selected groups of the interest form', () => {
    const result = validateSubmission(formData({ form: 'interest', email: 'a@b.fi', groups: ['Nuoret', 'Aikuiset'] }));
    expect(result).toMatchObject({
      ok: true,
      lang: 'fi',
      entries: [
        ['Sähköposti', 'a@b.fi'],
        ['Ryhmä', 'Nuoret, Aikuiset'],
      ],
    });
  });

  it('rejects unknown forms, missing required fields and bad addresses', () => {
    expect(validateSubmission(formData({ form: 'other' }))).toEqual({ ok: false, reason: 'unknown-form' });
    expect(validateSubmission(formData({ ...corporate, name: '  ' }))).toEqual({
      ok: false,
      reason: 'missing-field',
      field: 'name',
    });
    for (const email of ['nope', 'a@b', 'a b@c.fi', 'a@b.fi,x@y.fi', '<a@b.fi>']) {
      expect(validateSubmission(formData({ ...corporate, email }))).toMatchObject({ ok: false, reason: 'invalid-email' });
    }
  });

  it('flags a filled honeypot', () => {
    expect(validateSubmission(formData({ ...corporate, website: 'https://spam.example' }))).toEqual({
      ok: false,
      reason: 'honeypot',
    });
  });

  it('keeps single-line fields on one line and ignores undeclared fields', () => {
    const result = validateSubmission(formData({ ...corporate, name: 'Ada\r\nBcc: x@y.fi', extra: 'ignored' }));
    expect(result.ok && result.entries[0]).toEqual(['Nimi', 'Ada Bcc: x@y.fi']);
    expect(result.ok && result.entries.flat()).not.toContain('ignored');
  });

  it('rejects over-long values', () => {
    expect(validateSubmission(formData({ ...corporate, name: 'x'.repeat(201) }))).toMatchObject({
      ok: false,
      reason: 'too-long',
      field: 'name',
    });
    expect(validateSubmission(formData({ ...corporate, message: 'x'.repeat(5000) })).ok).toBe(true);
  });
});

describe('composeEmail', () => {
  it('addresses the club, replies to the visitor and uses the subject of the page language', () => {
    const submission = validateSubmission(formData(corporate));
    if (!submission.ok) throw new Error('expected a valid submission');
    const email = composeEmail(submission, { to: 'club@example.com', sender: 'lomake@eramiekkailu.fi' });
    expect(email).toMatchObject({
      to: 'club@example.com',
      from: { email: 'lomake@eramiekkailu.fi' },
      replyTo: 'ada@example.com',
      subject: 'Fencing event request',
    });
    expect(email.text.split('\n').slice(0, 2)).toEqual(['Nimi: Ada Lovelace', 'Yritys: Analytical Engines Ltd']);
  });
});

describe('verifyTurnstile', () => {
  const expected = { action: 'corporate', hostname: 'eramiekkailu.fi' };
  const good = { success: true, action: 'corporate', hostname: 'eramiekkailu.fi' };
  const respond = (body: unknown, ok = true) =>
    vi.fn(async () => ({ ok, json: async () => body }) as Response) as unknown as typeof fetch;

  it('passes only when Cloudflare confirms the token for this form and hostname', async () => {
    const fetch = respond(good);
    expect(await verifyTurnstile('token', 'secret', expected, { ip: '1.2.3.4', fetch })).toBe(true);
    const body = vi.mocked(fetch).mock.calls[0]![1]!.body as URLSearchParams;
    expect(Object.fromEntries(body)).toEqual({ secret: 'secret', response: 'token', remoteip: '1.2.3.4' });
  });

  it('rejects a token issued for another form or hostname', async () => {
    expect(await verifyTurnstile('token', 'secret', expected, { fetch: respond({ ...good, action: 'interest' }) })).toBe(false);
    expect(await verifyTurnstile('token', 'secret', expected, { fetch: respond({ ...good, hostname: 'localhost' }) })).toBe(false);
  });

  it('fails without a usable token, on rejection and on errors', async () => {
    expect(await verifyTurnstile('', 'secret', expected, { fetch: respond(good) })).toBe(false);
    expect(await verifyTurnstile('x'.repeat(2049), 'secret', expected, { fetch: respond(good) })).toBe(false);
    expect(await verifyTurnstile('token', 'secret', expected, { fetch: respond({ ...good, success: false }) })).toBe(false);
    expect(await verifyTurnstile('token', 'secret', expected, { fetch: respond(good, false) })).toBe(false);
    const failing = vi.fn(async () => {
      throw new Error('network');
    }) as unknown as typeof fetch;
    expect(await verifyTurnstile('token', 'secret', expected, { fetch: failing })).toBe(false);
  });
});

describe('form recipient', () => {
  const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

  it('is the club address in src/content/club.yaml', () => {
    expect(read('src/content/club.yaml')).toContain(`email: ${site.forms.recipient}`);
  });

  it('is the only address the e-mail binding in cloudflare.config.ts can send to', () => {
    expect(read('cloudflare.config.ts')).toContain(`const FORM_RECIPIENT = '${site.forms.recipient}';`);
  });
});
