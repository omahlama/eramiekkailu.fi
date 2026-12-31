// Hero carousel: changes every 6 s; stops from the pause button or when the
// visitor prefers reduced motion. The visible slides are picked by the inline
// script in HeroCarousel.astro before this runs.

const INTERVAL_MS = 6000;

function load(img: HTMLImageElement): void {
  if (img.dataset.src) {
    img.srcset = img.dataset.srcset ?? '';
    img.src = img.dataset.src;
    delete img.dataset.src;
  }
}

export function initCarousel(): void {
  const carousel = document.querySelector('.carousel');
  if (!carousel) return;
  const slides = [...carousel.querySelectorAll<HTMLImageElement>('.slide')];
  const dots = [...carousel.querySelectorAll<HTMLButtonElement>('.carousel-dot')];
  const pause = carousel.querySelector<HTMLButtonElement>('.carousel-pause');
  if (!slides.length || !pause) return;

  let index = 0;
  let timer: ReturnType<typeof setInterval> | null = null;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const show = (n: number) => {
    index = (n + slides.length) % slides.length;
    load(slides[index]!);
    load(slides[(index + 1) % slides.length]!);
    slides.forEach((slide, k) => {
      slide.classList.toggle('current', k === index);
      slide.setAttribute('aria-hidden', k === index ? 'false' : 'true');
    });
    dots.forEach((dot, k) => {
      if (k === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  };
  const stop = () => {
    if (timer) clearInterval(timer);
    timer = null;
  };
  const markPaused = () => {
    pause.setAttribute('aria-pressed', 'true');
    pause.setAttribute('aria-label', pause.dataset.resumeLabel ?? '');
  };
  const start = () => {
    stop();
    timer = setInterval(() => show(index + 1), INTERVAL_MS);
    pause.setAttribute('aria-pressed', 'false');
    pause.setAttribute('aria-label', pause.dataset.pauseLabel ?? '');
  };

  dots.forEach((dot, k) =>
    dot.addEventListener('click', () => {
      show(k);
      if (timer) start();
    }),
  );
  pause.addEventListener('click', () => {
    if (timer) {
      stop();
      markPaused();
    } else start();
  });
  // Preload the second slide once the page itself has finished loading.
  const preloadNext = () => load(slides[1 % slides.length]!);
  if (document.readyState === 'complete') preloadNext();
  else window.addEventListener('load', preloadNext);

  if (reducedMotion) markPaused();
  else start();
}
