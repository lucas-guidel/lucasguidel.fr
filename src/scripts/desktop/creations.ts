/**
 * Widget « Mes créations » : une photo toutes les `INTERVAL_MS`, en fondu (CSS), dans l'ordre des
 * fichiers. La suivante est marquée `data-next` à l'avance pour être chargée avant son tour.
 * Arrêté quand l'onglet est caché et en reduced motion.
 */
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';

const INTERVAL_MS = 6_000;

const reducedMotion = REDUCED_MOTION;

export function initCreations(): void {
  const slides = [...document.querySelectorAll<HTMLElement>('[data-creation]')];
  if (slides.length < 2) return;
  let index = 0;
  let timer = 0;

  const mark = (slide: HTMLElement | undefined, state: 'current' | 'previous' | 'next'): void => {
    slides.find((item) => item.dataset[state] !== undefined)?.removeAttribute(`data-${state}`);
    slide?.setAttribute(`data-${state}`, '');
  };

  const advance = (): void => {
    mark(slides[index], 'previous');
    index = (index + 1) % slides.length;
    mark(slides[index], 'current');
    mark(slides[(index + 1) % slides.length], 'next');
  };

  const sync = (): void => {
    window.clearInterval(timer);
    timer = 0;
    if (!reducedMotion.matches && !document.hidden) {
      timer = window.setInterval(advance, INTERVAL_MS);
    }
  };

  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  sync();
}
