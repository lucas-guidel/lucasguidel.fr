/**
 * Fond d'écran photo (`Wallpaper.astro`). Le script en ligne a déjà marqué la photo du premier
 * affichage (`data-current`). Ici :
 * - « Photo » : la photo choisie dans Réglages ;
 * - « Carrousel » : une photo toutes les `INTERVAL_MS`, en fondu (CSS), dans un ordre aléatoire
 *   mélangé à nouveau à chaque tour. La suivante est marquée `data-next` à l'avance pour être
 *   chargée avant son tour. Arrêté quand l'onglet est caché et en reduced motion.
 */
import { getPreferences } from './preferences';
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';

const INTERVAL_MS = 5_000;
const reducedMotion = REDUCED_MOTION;
/** Le carrousel ne tourne que sur ordinateur : sur mobile, la photo choisie reste fixe. */
const DESKTOP = window.matchMedia('(min-width: 64rem)');

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

export function initWallpaper(): void {
  const photos = [...document.querySelectorAll<HTMLElement>('[data-wallpaper-image]')];
  if (photos.length === 0) return;
  let timer = 0;
  let queue: HTMLElement[] = [];

  const marked = (state: 'current' | 'previous' | 'next'): HTMLElement | undefined =>
    photos.find((photo) => photo.dataset[state] !== undefined);

  const mark = (photo: HTMLElement | undefined, state: 'current' | 'previous' | 'next'): void => {
    marked(state)?.removeAttribute(`data-${state}`);
    photo?.setAttribute(`data-${state}`, '');
    // Affichée : le chargement différé n'apporte plus rien, il retarderait seulement l'image.
    const image = photo?.querySelector('img');
    if (image) image.loading = 'eager';
  };

  /** Prochaine photo : on vide une file mélangée, sans jamais reprendre celle à l'écran. */
  const upcoming = (): HTMLElement | undefined => {
    if (queue.length === 0) {
      queue = shuffle(photos.filter((photo) => photo !== marked('current')));
    }
    return queue.shift();
  };

  const advance = (): void => {
    const next = marked('next') ?? upcoming();
    mark(marked('current'), 'previous');
    mark(next, 'current');
    mark(upcoming(), 'next');
  };

  const sync = (): void => {
    window.clearInterval(timer);
    timer = 0;
    const { wallpaper, photo } = getPreferences();
    if (wallpaper === 'photo' || (wallpaper === 'carousel' && !DESKTOP.matches)) {
      mark(photos.find((item) => item.dataset.photoId === photo) ?? photos[0], 'current');
      mark(undefined, 'previous');
      mark(undefined, 'next');
      return;
    }
    if (wallpaper !== 'carousel' || photos.length < 2) return;
    if (!marked('next')) mark(upcoming(), 'next');
    if (!reducedMotion.matches && !document.hidden) {
      timer = window.setInterval(advance, INTERVAL_MS);
    }
  };

  document.addEventListener('site:preferences', sync);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  DESKTOP.addEventListener('change', sync);
  sync();
}
