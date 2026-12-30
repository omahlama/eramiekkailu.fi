// Event tracking: data-track="Name" -> Plausible / GA4 / Facebook pixel.

declare global {
  interface Window {
    plausible?: (name: string, opts?: { props?: Record<string, unknown> }) => void;
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function track(name: string, props: Record<string, unknown> = {}): void {
  try {
    window.plausible?.(name, { props });
    window.gtag?.('event', 'cta_click', { cta: name, ...props });
    // Sign-ups and quote requests count as leads.
    if (/^Ilmoittaudu|^Tarjous/.test(name)) window.fbq?.('track', 'Lead');
  } catch {
    // Tracking must never break the page.
  }
}

export function initTracking(): void {
  document.addEventListener('click', (event) => {
    const el = (event.target as Element | null)?.closest?.('[data-track]');
    const name = el?.getAttribute('data-track');
    if (name) track(name);
  });
}
