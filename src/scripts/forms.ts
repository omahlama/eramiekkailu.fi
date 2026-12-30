// Forms: POST to the endpoint (src/pages/api/forms.ts); if that is not
// configured or fails, open a pre-filled e-mail instead so no message is lost.

import { composeBody, HONEYPOT_FIELD, type Entries } from '../lib/forms/fields';
import { track } from './tracking';

const doneEvents: Record<string, string> = {
  corporate: 'Tarjouspyyntö lähetetty',
  interest: 'Kiinnostus lähetetty',
};

function initForm(form: HTMLFormElement): void {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const done = form.parentNode?.querySelector<HTMLElement>('.form-done');

    const finish = (message?: string) => {
      track(doneEvents[form.dataset.form ?? ''] ?? 'Lomake lähetetty');
      if (!done) return;
      if (message) done.querySelector('p')!.textContent = message;
      done.hidden = false;
      form.hidden = true;
      done.focus();
    };

    const mailto = () => {
      const labels = JSON.parse(form.dataset.labels ?? '{}') as Record<string, string>;
      const entries: Entries = Object.entries(labels)
        .map(([name, label]): [string, string] => [label, data.getAll(name).filter(Boolean).join(', ')])
        .filter(([, value]) => value);
      const subject = form.dataset.subject ?? 'Yhteydenotto';
      window.location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composeBody(entries))}`;
      finish(form.dataset.mailFallback);
    };

    const endpoint = form.dataset.endpoint;
    if (!endpoint || data.get(HONEYPOT_FIELD)) return endpoint ? finish() : mailto();
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    try {
      const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      finish();
    } catch {
      mailto();
    } finally {
      if (button) button.disabled = false;
    }
  });
}

export function initForms(): void {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(initForm);
}
