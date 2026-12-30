const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Asks Cloudflare whether a Turnstile token is genuine. Any failure (missing
 * token, network error, rejected token) counts as not verified.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  secret: string,
  opts: { ip?: string | null; fetch?: typeof fetch } = {},
): Promise<boolean> {
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (opts.ip) body.set('remoteip', opts.ip);
  try {
    const res = await (opts.fetch ?? fetch)(VERIFY_URL, { method: 'POST', body });
    if (!res.ok) return false;
    const result = (await res.json()) as { success?: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}
