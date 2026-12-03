/**
 * Réduire les animations : la préférence de l'appareil (`prefers-reduced-motion`) OU le réglage
 * du site (Accessibilité, `data-motion='reduce'` sur `<html>`). Même forme qu'un `matchMedia`
 * (`matches`, écouteur `change`) : les scripts l'utilisent à sa place sans autre changement.
 */
const media = window.matchMedia('(prefers-reduced-motion: reduce)');

export const REDUCED_MOTION = {
  get matches(): boolean {
    return media.matches || document.documentElement.dataset.motion === 'reduce';
  },
  /** Prévenu quand l'appareil ou le réglage du site change. */
  addEventListener(_type: 'change', listener: () => void): void {
    media.addEventListener('change', listener);
    document.addEventListener('site:preferences', listener);
  },
};
