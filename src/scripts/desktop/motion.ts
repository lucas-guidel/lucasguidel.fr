/**
 * Mouvements des fenêtres (Web Animations). Durées et courbes lues dans les tokens CSS : les
 * changer se fait dans `tokens.css` uniquement. On n'anime que `transform` et `opacity`.
 */
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';

const REDUCED = REDUCED_MOTION;

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function duration(name: string): number {
  const value = token(name);
  const amount = parseFloat(value);
  if (Number.isNaN(amount)) return 0;
  return value.endsWith('ms') ? amount : amount * 1000;
}

function easing(name: string): string {
  return token(name) || 'ease';
}

/** Icône affichée d'une appli (dock, ou écran d'accueil sur mobile), s'il y en a une. */
function iconRect(key: string): DOMRect | null {
  for (const icon of document.querySelectorAll(`[data-dock-app="${key}"] .app-icon`)) {
    const rect = icon.getBoundingClientRect();
    if (rect.width > 0) return rect;
  }
  return null;
}

/** Transformation qui pose `el` (non transformé) sur l'icône de son appli. */
function onIcon(el: HTMLElement, key: string): Keyframe {
  const icon = iconRect(key);
  const box = el.getBoundingClientRect();
  if (!icon || box.width === 0 || box.height === 0) {
    return {
      transformOrigin: '50% 100%',
      transform: 'translateY(2rem) scale(0.9)',
    };
  }
  const dx = icon.left - box.left;
  const dy = icon.top - box.top;
  return {
    transformOrigin: '0 0',
    transform: `translate(${dx}px, ${dy}px) scale(${icon.width / box.width}, ${icon.height / box.height})`,
  };
}

function settle(animation: Animation): Promise<void> {
  return animation.finished.then(
    () => undefined,
    () => undefined,
  );
}

function stop(el: HTMLElement): void {
  for (const animation of el.getAnimations()) animation.cancel();
}

/** La fenêtre jaillit de l'icône de son appli ; le ressort la pose. */
export function growFromIcon(el: HTMLElement, key: string): void {
  stop(el);
  if (REDUCED.matches) {
    el.animate(
      { opacity: [0, 1] },
      { duration: duration('--dur-fast'), easing: easing('--ease-out') },
    );
    return;
  }
  const from = onIcon(el, key);
  el.animate(
    [
      { ...from, opacity: 0 },
      { opacity: 1, offset: 0.3 },
      { transformOrigin: from.transformOrigin, transform: 'none', opacity: 1 },
    ],
    { duration: duration('--dur-spring'), easing: easing('--ease-spring') },
  );
}

/**
 * Fermeture (pastille rouge, Échap) : comme sur macOS, pas de trajet vers le dock, la fenêtre
 * s'efface en reculant à peine. Même contrat que `shrinkToIcon` : appeler le `release` rendu.
 */
export async function fadeAway(el: HTMLElement): Promise<() => void> {
  stop(el);
  const animation = el.animate(
    REDUCED.matches
      ? { opacity: [1, 0] }
      : [
          { transform: 'none', opacity: 1 },
          { transform: 'scale(0.97)', opacity: 0 },
        ],
    { duration: duration('--dur-fast'), easing: easing('--ease-out'), fill: 'forwards' },
  );
  await settle(animation);
  return () => animation.cancel();
}

/**
 * La fenêtre retourne dans l'icône de son appli (réduction, pastille jaune). L'état final reste
 * appliqué : à l'appelant de masquer ou retirer la fenêtre, puis d'appeler le `release` rendu.
 */
export async function shrinkToIcon(el: HTMLElement, key: string): Promise<() => void> {
  stop(el);
  const animation = REDUCED.matches
    ? el.animate(
        { opacity: [1, 0] },
        {
          duration: duration('--dur-fast'),
          easing: easing('--ease-out'),
          fill: 'forwards',
        },
      )
    : el.animate(
        [
          {
            transformOrigin: onIcon(el, key).transformOrigin,
            transform: 'none',
            opacity: 1,
          },
          { opacity: 1, offset: 0.55 },
          { ...onIcon(el, key), opacity: 0 },
        ],
        {
          duration: duration('--dur-base') + duration('--dur-fast'),
          easing: easing('--ease-in'),
          fill: 'forwards',
        },
      );
  await settle(animation);
  return () => animation.cancel();
}

/** Agrandir / rétablir : la fenêtre passe de son ancienne boîte à la nouvelle (FLIP). */
export function morphFrom(el: HTMLElement, before: DOMRect): void {
  stop(el);
  const after = el.getBoundingClientRect();
  if (REDUCED.matches || after.width === 0 || after.height === 0) return;
  const transform = `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${
    before.width / after.width
  }, ${before.height / after.height})`;
  el.animate(
    [
      { transformOrigin: '0 0', transform },
      { transformOrigin: '0 0', transform: 'none' },
    ],
    {
      duration: duration('--dur-spring'),
      easing: easing('--ease-spring-soft'),
    },
  );
}

/** Changement de contenu dans la même fenêtre (étude de cas, retour à la liste). */
export function fadeIn(el: HTMLElement): void {
  el.animate(
    { opacity: [0, 1] },
    { duration: duration('--dur-base'), easing: easing('--ease-out') },
  );
}
