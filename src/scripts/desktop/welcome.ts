/**
 * Note de bienvenue : à la première ouverture de session (l'écran de verrouillage se lève), la
 * fenêtre Notes s'ouvre sur la note épinglée, comme une appli qui s'ouvre au démarrage. Une fois
 * par session, sur ordinateur seulement : sur mobile, une appli plein écran cacherait l'accueil.
 */
import { appPath, currentLocale } from './routes';
import { openAddress } from './window-manager';

const WELCOMED_KEY = 'lg:welcomed';
const DESKTOP = window.matchMedia('(min-width: 64rem)');

function alreadyWelcomed(): boolean {
  try {
    if (sessionStorage.getItem(WELCOMED_KEY) === '1') return true;
    sessionStorage.setItem(WELCOMED_KEY, '1');
  } catch {
    // Stockage indisponible : on accueille quand même, une fois par page.
  }
  return false;
}

export function initWelcome(): void {
  document.addEventListener(
    'site:unlocked',
    () => {
      if (!DESKTOP.matches || alreadyWelcomed()) return;
      if (document.querySelector('[data-window="notes"]')) return;
      openAddress(appPath('notes', currentLocale()));
    },
    { once: true },
  );
}
