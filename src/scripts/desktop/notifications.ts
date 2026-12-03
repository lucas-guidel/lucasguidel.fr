/**
 * Arrivée sur le bureau, une fois par session, quand l'écran de verrouillage se lève :
 * - au bout de `MESSAGE_DELAY_MS`, la notification « Lucas Guidel » de Messages, la pastille « 1 »
 *   sur l'icône Messages et, sur ordinateur, l'icône qui rebondit dans le dock ;
 * - au bout de `PROJECT_DELAY_MS`, une fois la première partie, la notification du projet à la une.
 * Chaque notification part seule après `VISIBLE_MS` (pas tant que la souris ou le focus est
 * dessus), avec sa croix, ou quand on l'ouvre. La pastille part quand Messages s'ouvre.
 */
import { playSound } from '@/scripts/sound/sounds';

const MESSAGE_DELAY_MS = 2_500;
/** Après la disparition de la première (2,5 + 8 s), le temps de la lire et d'y réagir. */
const PROJECT_DELAY_MS = 14_000;
const VISIBLE_MS = 8_000;
const NOTIFIED_KEY = 'lg:notified';

declare global {
  interface DocumentEventMap {
    /** Une appli vient de s'ouvrir dans une fenêtre (`window-manager.ts`). */
    'site:window-open': CustomEvent<string>;
  }
}

function alreadyNotified(): boolean {
  try {
    if (sessionStorage.getItem(NOTIFIED_KEY) === '1') return true;
    sessionStorage.setItem(NOTIFIED_KEY, '1');
  } catch {
    // Stockage indisponible : on notifie quand même, une fois par page.
  }
  return false;
}

function badges(app: string): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(`[data-app-badge="${app}"]`)];
}

function dismiss(notice: HTMLElement): void {
  if (notice.hidden || notice.dataset.leaving !== undefined) return;
  notice.dataset.leaving = '';
  const finish = (): void => {
    notice.hidden = true;
    delete notice.dataset.leaving;
  };
  const leaving = notice.getAnimations();
  if (leaving.length === 0) finish();
  else void Promise.allSettled(leaving.map((animation) => animation.finished)).then(finish);
}

function show(notice: HTMLElement | null): void {
  if (!notice) return;
  notice.hidden = false;
  playSound('notify');
  let timer = window.setTimeout(() => dismiss(notice), VISIBLE_MS);
  const hold = (): void => window.clearTimeout(timer);
  const release = (): void => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => dismiss(notice), VISIBLE_MS / 2);
  };
  notice.addEventListener('pointerenter', hold);
  notice.addEventListener('focusin', hold);
  notice.addEventListener('pointerleave', release);
  notice.addEventListener('focusout', release);
}

export function initNotifications(): void {
  const stack = document.querySelector<HTMLElement>('[data-notifications]');
  if (!stack) return;

  stack.addEventListener('click', (event) => {
    const notice = event.target instanceof Element ? event.target.closest('article') : null;
    if (!(notice instanceof HTMLElement)) return;
    // La croix ferme ; le lien ouvre l'appli (gestionnaire de fenêtres) et la notification part.
    dismiss(notice);
  });

  document.addEventListener('site:window-open', (event) => {
    if (event.detail !== 'messages') return;
    for (const badge of badges('messages')) badge.hidden = true;
  });

  document.addEventListener(
    'site:unlocked',
    () => {
      if (alreadyNotified()) return;
      window.setTimeout(() => {
        show(stack.querySelector<HTMLElement>('[data-notification="messages"]'));
        if (!document.querySelector('[data-window="messages"]')) {
          for (const badge of badges('messages')) badge.hidden = false;
        }
        const icon = document.querySelector<HTMLElement>('.dock [data-dock-app="messages"]');
        if (icon) {
          icon.dataset.bounce = '';
          icon.addEventListener('animationend', () => delete icon.dataset.bounce, { once: true });
        }
      }, MESSAGE_DELAY_MS);
      window.setTimeout(
        () => show(stack.querySelector<HTMLElement>('[data-notification="project"]')),
        PROJECT_DELAY_MS,
      );
    },
    { once: true },
  );
}
