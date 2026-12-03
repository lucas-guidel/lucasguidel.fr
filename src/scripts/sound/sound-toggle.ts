/**
 * Bouton Son de la barre de menus (`SoundToggle.astro`) : bascule la préférence `sound`. Un
 * changement fait ailleurs (Réglages, autre onglet) est reflété grâce à `site:preferences`.
 */
import { getPreferences, setPreference } from '@/scripts/desktop/preferences';

export function initSoundToggle(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-sound-toggle]');
  if (!button) return;
  button.hidden = false;

  const sync = (): void => {
    button.setAttribute('aria-pressed', String(getPreferences().sound === 'on'));
  };

  button.addEventListener('click', () => {
    setPreference('sound', getPreferences().sound === 'on' ? 'off' : 'on');
  });

  document.addEventListener('site:preferences', sync);
  sync();
}
