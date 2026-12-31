import { composeBody, forms } from './fields';
import type { Submission } from './validate';

export interface OutgoingEmail {
  to: string;
  from: { email: string; name: string };
  replyTo: string;
  subject: string;
  text: string;
}

/** The e-mail the club receives for a valid submission. Replying answers the visitor. */
export function composeEmail(
  submission: Extract<Submission, { ok: true }>,
  opts: { to: string; sender: string },
): OutgoingEmail {
  return {
    to: opts.to,
    from: { email: opts.sender, name: 'eramiekkailu.fi' },
    replyTo: submission.email,
    subject: forms[submission.form].subject[submission.lang],
    text: composeBody(submission.entries),
  };
}
