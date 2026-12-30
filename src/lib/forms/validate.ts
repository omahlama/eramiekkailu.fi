import { forms, HONEYPOT_FIELD, isFormId, type Entries, type FieldSpec, type FormId } from './fields';

export type Submission =
  | { ok: true; form: FormId; lang: 'fi' | 'en'; email: string; entries: Entries }
  | { ok: false; reason: 'unknown-form' | 'honeypot' | 'missing-field' | 'invalid-email' | 'too-long'; field?: string };

const DEFAULT_MAX = 200;
// Deliberately simple: one @, no spaces or angle brackets, a dot in the domain.
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

/** Collapse line breaks so a value can never add lines (or headers) of its own. */
const singleLine = (v: string) => v.replace(/[\r\n]+/g, ' ').trim();

/**
 * Checks a submitted form. Only fields defined in fields.ts are read, so
 * unknown input is ignored rather than forwarded to the inbox.
 */
export function validateSubmission(data: FormData): Submission {
  const form = data.get('form');
  if (!isFormId(form)) return { ok: false, reason: 'unknown-form' };
  if (String(data.get(HONEYPOT_FIELD) ?? '').trim() !== '') return { ok: false, reason: 'honeypot' };

  const lang = data.get('lang') === 'en' ? 'en' : 'fi';
  const entries: Entries = [];
  let email = '';

  for (const [name, spec] of Object.entries(forms[form].fields) as [string, FieldSpec][]) {
    const raw = data.getAll(name).filter((v): v is string => typeof v === 'string');
    const value =
      spec.type === 'list'
        ? raw.map(singleLine).filter(Boolean).join(', ')
        : spec.type === 'multiline'
          ? (raw[0] ?? '').replace(/\r\n?/g, '\n').trim()
          : singleLine(raw[0] ?? '');

    if (!value) {
      if (spec.required) return { ok: false, reason: 'missing-field', field: name };
      continue;
    }
    if (value.length > (spec.maxLength ?? DEFAULT_MAX)) return { ok: false, reason: 'too-long', field: name };
    if (spec.type === 'email') {
      if (!EMAIL.test(value)) return { ok: false, reason: 'invalid-email', field: name };
      email = value;
    }
    entries.push([spec.label, value]);
  }

  return { ok: true, form, lang, email, entries };
}
