/**
 * Qualité adaptative. Le flou du verre est recalculé à chaque image où ce qu'il y a derrière
 * change (fenêtre déplacée, défilement) et son coût grandit avec la surface. Sur une machine qui
 * n'arrive pas à suivre, le site passe en qualité allégée : verre sans flou mais opaque
 * (`:root[data-quality='lite']`). Le rendu reste dans la DA, la fluidité passe avant le détail.
 *
 * Forcer un mode pour tester : `?quality=lite` ou `?quality=full` dans l'URL.
 */

export type Quality = 'full' | 'lite';

declare global {
  interface DocumentEventMap {
    'site:quality': CustomEvent<Quality>;
  }
}

/**
 * On allège si un quart des images dépasse 22 ms (moins de 45 images/s). Le 75e centile capte
 * les saccades répétées, qu'une simple moyenne ou médiane laisserait passer.
 */
const SLOW_FRAME_MS = 22;
const SLOW_QUANTILE = 0.75;
/** Un écart plus long signale un onglet bridé (masqué, en arrière-plan) : l'échantillon est ignoré. */
const THROTTLED_FRAME_MS = 250;
/** Nombre d'images par fenêtre de mesure. */
const WINDOW_FRAMES = 60;
/** Laisse passer l'intro du premier chargement avant de mesurer. */
const SETTLE_MS = 1500;
/** La surveillance s'arrête ensuite : la machine ne change pas en cours de visite. */
const MONITOR_MS = 30_000;

let quality: Quality = 'full';

export function currentQuality(): Quality {
  return quality;
}

function apply(next: Quality): void {
  quality = next;
  document.documentElement.dataset.quality = next;
  document.dispatchEvent(new CustomEvent('site:quality', { detail: next }));
}

function quantile(values: readonly number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * q)] ?? 0;
}

function monitor(): void {
  const deadline = performance.now() + MONITOR_MS;
  let last = 0;
  let samples: number[] = [];

  const step = (now: number): void => {
    if (last !== 0 && now - last < THROTTLED_FRAME_MS) samples.push(now - last);
    last = now;

    if (samples.length >= WINDOW_FRAMES) {
      if (quantile(samples, SLOW_QUANTILE) > SLOW_FRAME_MS) {
        apply('lite');
        return;
      }
      samples = [];
    }
    if (now < deadline) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function initQuality(): void {
  const forced = new URLSearchParams(window.location.search).get('quality');
  if (forced === 'lite' || forced === 'full') {
    apply(forced);
    return;
  }
  window.setTimeout(monitor, SETTLE_MS);
}
