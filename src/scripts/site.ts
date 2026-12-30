// Client-side behaviour for every page; loaded from BaseLayout.

import { initCarousel } from './carousel';
import { initForms } from './forms';
import { initTracking } from './tracking';

/** Mobile menu toggle. */
function initNav(): void {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('nav');
  if (!toggle || !nav) return;
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

/** The mobile sign-up bar appears once the hero has been scrolled past. */
function initStickyCta(): void {
  const sticky = document.getElementById('sticky-cta');
  if (!sticky) return;
  const hero = document.querySelector('.hero');
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      sticky.classList.toggle('show', !entries[0]!.isIntersecting);
    }).observe(hero);
  } else {
    sticky.classList.add('show');
  }
}

initNav();
initTracking();
initCarousel();
initStickyCta();
initForms();
