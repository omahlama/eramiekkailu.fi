/**
 * The two forms of the site, shared by the browser (mailto fallback) and the
 * endpoint (validation and e-mail). Field keys are the `name` attributes of
 * the inputs; labels are what the club reads in the resulting e-mail.
 */

export type FormId = 'corporate' | 'interest';

export interface FieldSpec {
  /** Label in the e-mail the club receives (always Finnish). */
  label: string;
  required?: boolean;
  type?: 'text' | 'email' | 'multiline' | 'list';
  maxLength?: number;
}

export const forms = {
  corporate: {
    subject: { fi: 'Tarjouspyyntö: miekkailutapahtuma', en: 'Fencing event request' },
    fields: {
      name: { label: 'Nimi', required: true },
      organisation: { label: 'Yritys' },
      email: { label: 'Sähköposti', required: true, type: 'email' },
      phone: { label: 'Puhelin' },
      occasion: { label: 'Tilaisuus' },
      groupSize: { label: 'Ryhmän koko' },
      dates: { label: 'Ajankohta' },
      message: { label: 'Viesti', type: 'multiline', maxLength: 5000 },
    },
  },
  interest: {
    subject: { fi: 'Ilmoita seuraavasta alkeiskurssista', en: 'Notify me about the next beginner course' },
    fields: {
      email: { label: 'Sähköposti', required: true, type: 'email' },
      groups: { label: 'Ryhmä', type: 'list' },
    },
  },
} as const satisfies Record<
  FormId,
  { subject: Record<'fi' | 'en', string>; fields: Record<string, FieldSpec> }
>;

/** Hidden field that only bots fill in. */
export const HONEYPOT_FIELD = 'website';
/** Field that Cloudflare Turnstile adds to the form. */
export const TURNSTILE_FIELD = 'cf-turnstile-response';

export const isFormId = (v: unknown): v is FormId => v === 'corporate' || v === 'interest';

/** Label/value pairs in field order, skipping empty values. */
export type Entries = [label: string, value: string][];

/** The message text: one "Label: value" line per filled field. */
export const composeBody = (entries: Entries): string => entries.map(([label, value]) => `${label}: ${value}`).join('\n');
