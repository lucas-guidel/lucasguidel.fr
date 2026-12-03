/**
 * Écran de verrouillage (`LockScreen.astro`). Le script en ligne du `<head>` a déjà posé
 * `data-lock="locked"` sur `<html>` si la session n'est pas encore ouverte ; ici, on rend le
 * reste de la page inerte, puis n'importe quelle touche, un clic ou un toucher ouvre la session :
 * `opening` joue l'animation (CSS), l'attribut disparaît quand tout est fini.
 */
import { playSound } from '@/scripts/sound/sounds';
import { LOCK_STORAGE_KEY } from './lock-key';

/** Filet de sécurité si une animation ne se termine jamais (onglet caché…). */
const MAX_ANIMATION_MS = 2000;
/** Touches qui ne comptent pas comme « appuyer sur une touche ». */
const IGNORED_KEYS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Fn']);

declare global {
  interface DocumentEventMap {
    /** Session ouverte : l'écran de verrouillage vient de se lever. */
    'site:unlocked': CustomEvent<null>;
  }
}

const root = document.documentElement;
let screen: HTMLElement | null = null;
let busy = false;

function background(): HTMLElement[] {
  return [...document.body.children].filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el !== screen &&
      el.tagName !== 'SCRIPT' &&
      el.tagName !== 'DIALOG',
  );
}

function setInert(inert: boolean): void {
  for (const el of background()) el.inert = inert;
}

/** Attend la fin des animations lancées par le changement d'état (CSS), avec un plafond. */
async function settle(): Promise<void> {
  // `getAnimations()` recalcule les styles : les animations CSS du nouvel état y sont déjà.
  const running = document
    .getAnimations()
    .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity);
  await Promise.race([
    Promise.allSettled(running.map((animation) => animation.finished)),
    new Promise((resolve) => setTimeout(resolve, MAX_ANIMATION_MS)),
  ]);
}

function remember(unlocked: boolean): void {
  try {
    if (unlocked) sessionStorage.setItem(LOCK_STORAGE_KEY, '1');
  } catch {
    // Stockage indisponible : l'écran reviendra au prochain passage sur l'accueil.
  }
}

async function unlock(): Promise<void> {
  if (busy || root.dataset.lock !== 'locked') return;
  busy = true;
  remember(true);
  setInert(false);
  root.dataset.lock = 'opening';
  await settle();
  delete root.dataset.lock;
  busy = false;
  // Le focus part sur le contenu, comme après le lien d'évitement.
  const main = document.querySelector<HTMLElement>('main');
  if (main) {
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
    main.addEventListener('blur', () => main.removeAttribute('tabindex'), { once: true });
  }
  document.dispatchEvent(new CustomEvent('site:unlocked', { detail: null }));
}

/** « Verrouiller l'écran » (menu LG, Spotlight). */
export function lockScreen(): void {
  if (!screen || busy || root.dataset.lock !== undefined) return;
  busy = true;
  document.querySelector<HTMLElement>('[popover]:popover-open')?.hidePopover();
  root.dataset.lock = 'locking';
  playSound('lock');
  setInert(true);
  screen.querySelector<HTMLElement>('[data-lock-open]')?.focus({ preventScroll: true });
  void settle().then(() => {
    root.dataset.lock = 'locked';
    busy = false;
  });
}

export function initLockScreen(): void {
  screen = document.querySelector<HTMLElement>('[data-lock-screen]');
  if (!screen) return;

  document.addEventListener(
    'keydown',
    (event) => {
      if (root.dataset.lock !== 'locked' || IGNORED_KEYS.has(event.key)) return;
      // Entrée ou Espace sur le bouton : son clic s'en charge.
      if (
        event.target instanceof HTMLButtonElement &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      void unlock();
    },
    { capture: true },
  );
  // Clic, toucher ou glissé : tout geste qui se termine sur l'écran l'ouvre.
  screen.addEventListener('click', () => void unlock());
  screen.addEventListener('pointerup', () => void unlock());

  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-lock-now]')) lockScreen();
  });

  if (root.dataset.lock === 'locked') {
    setInert(true);
    screen.querySelector<HTMLElement>('[data-lock-open]')?.focus({ preventScroll: true });
  }
}
