import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { site } from '../../config';
import { composeEmail } from '../../lib/forms/email';
import { TURNSTILE_FIELD } from '../../lib/forms/fields';
import { verifyTurnstile } from '../../lib/forms/turnstile';
import { validateSubmission } from '../../lib/forms/validate';

// The only route that runs on the Worker; everything else is prerendered.
export const prerender = false;

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

/**
 * Receives the corporate quote request and the "notify me" form and forwards
 * them to the club inbox. On any non-2xx answer the browser falls back to a
 * pre-filled e-mail, so failing closed here never loses a message.
 */
export const POST: APIRoute = async ({ request, url, clientAddress }) => {
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return json(400, { ok: false, error: 'bad-request' });
  }

  const submission = validateSubmission(data);
  if (!submission.ok) {
    // Bots that fill the honeypot get a success answer and no e-mail.
    if (submission.reason === 'honeypot') return json(200, { ok: true });
    return json(400, { ok: false, error: submission.reason, field: submission.field });
  }

  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) return json(503, { ok: false, error: 'not-configured' });
  const token = data.get(TURNSTILE_FIELD);
  const human = await verifyTurnstile(
    typeof token === 'string' ? token : null,
    secret,
    { action: submission.form, hostname: url.hostname },
    { ip: clientAddress },
  );
  if (!human) return json(403, { ok: false, error: 'turnstile' });

  try {
    await env.EMAIL.send(composeEmail(submission, { to: site.forms.recipient, sender: site.forms.sender }));
  } catch (error) {
    console.error('Form e-mail failed', error);
    return json(502, { ok: false, error: 'send-failed' });
  }
  return json(200, { ok: true });
};
