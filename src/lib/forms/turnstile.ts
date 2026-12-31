const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export interface TurnstileExpectation {
  /** The widget's data-action; one per form, so a token cannot be reused across forms. */
  action: string;
  /** Hostname the visitor submitted from, so a token from another site or deployment is rejected. */
  hostname: string;
}

/**
 * Asks Cloudflare whether a Turnstile token is genuine and was issued for this
 * form on this hostname. Any failure (missing token, network error, timeout,
 * rejected token, wrong action or hostname) counts as not verified.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  secret: string,
  expected: TurnstileExpectation,
  opts: { ip?: string | null; fetch?: typeof fetch } = {},
): Promise<boolean> {
  if (!token || token.length > 2048) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (opts.ip) body.set('remoteip', opts.ip);
  try {
    const res = await (opts.fetch ?? fetch)(VERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    const result = (await res.json()) as { success?: boolean; action?: string; hostname?: string };
    return result.success === true && result.action === expected.action && result.hostname === expected.hostname;
  } catch {
    return false;
  }
}
