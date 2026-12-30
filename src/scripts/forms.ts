// Forms: POST to the endpoint (src/pages/api/forms.ts). On failure the form
// stays filled in, shows an error and gets a fresh Turnstile token for a retry.

import { track } from './tracking';

declare global {
  interface Window {
    turnstile?: { reset: (widget?: string | HTMLElement) => void };
  }
}

const doneEvents: Record<string, string> = {
  corporate: 'Tarjouspyyntö lähetetty',
  interest: 'Kiinnostus lähetetty',
};

function initForm(form: HTMLFormElement): void {
  const endpoint = form.dataset.endpoint!;
  const error = form.querySelector<HTMLElement>('.form-error');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const widget = form.querySelector<HTMLElement>('.cf-turnstile');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (error) error.hidden = true;
    if (button) button.disabled = true;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(String(response.status));
      track(doneEvents[form.dataset.form ?? ''] ?? 'Lomake lähetetty');
      const done = form.parentNode?.querySelector<HTMLElement>('.form-done');
      if (done) {
        done.hidden = false;
        form.hidden = true;
        done.focus();
      }
    } catch {
      // Turnstile tokens are single-use: get a new one before the next try.
      if (widget) window.turnstile?.reset(widget);
      if (error) {
        error.hidden = false;
        error.focus();
      }
    } finally {
      if (button) button.disabled = false;
    }
  });
}

export function initForms(): void {
  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach(initForm);
}
