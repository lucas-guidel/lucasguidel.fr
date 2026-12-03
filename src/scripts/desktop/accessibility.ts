/**
 * Panneau Accessibilité (`AccessibilityPanel.astro`) : ses contrôles lisent et écrivent les
 * préférences du site, comme Réglages. Un changement fait ailleurs (Réglages, autre onglet) est
 * reflété ici grâce à l'événement `site:preferences`.
 */
import { PREFERENCE_OPTIONS, type Preferences } from '@/data/preferences';
import { getPreferences, setPreference } from './preferences';

type ToggleKey = 'contrast' | 'motion' | 'transparency' | 'links';

function isToggleKey(name: string | undefined): name is ToggleKey {
  return name === 'contrast' || name === 'motion' || name === 'transparency' || name === 'links';
}

function isTextSize(value: string): value is Preferences['textSize'] {
  return PREFERENCE_OPTIONS.textSize.some((size) => size === value);
}

export function initAccessibility(): void {
  const panel = document.querySelector<HTMLElement>('[data-a11y-panel]');
  const button = document.querySelector<HTMLButtonElement>('[data-a11y-button]');
  if (!panel || !button) return;
  button.hidden = false;

  const sizes = [...panel.querySelectorAll<HTMLInputElement>('[data-a11y-choice="textSize"]')];
  const toggles = [...panel.querySelectorAll<HTMLInputElement>('[data-a11y-toggle]')];

  const sync = (): void => {
    const preferences = getPreferences();
    for (const input of sizes) input.checked = input.value === preferences.textSize;
    for (const input of toggles) {
      const key = input.dataset.a11yToggle;
      if (isToggleKey(key)) input.checked = preferences[key] === input.dataset.on;
    }
  };

  panel.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    if (input.dataset.a11yChoice === 'textSize' && isTextSize(input.value)) {
      setPreference('textSize', input.value);
      return;
    }
    const key = input.dataset.a11yToggle;
    if (!isToggleKey(key)) return;
    const value = input.checked ? input.dataset.on : input.dataset.off;
    const option = PREFERENCE_OPTIONS[key].find((candidate) => candidate === value);
    if (option) setPreference(key, option as Preferences[typeof key]);
  });

  // « Tous les réglages » : la fenêtre s'ouvre, le panneau se ferme.
  panel.querySelector('[data-a11y-more]')?.addEventListener('click', () => panel.hidePopover());

  document.addEventListener('site:preferences', sync);
  sync();
}
