import { onScopeLoad } from '@/scripts/desktop/scope';
import { getPreferences, photoIds, setPreference } from '@/scripts/desktop/preferences';
import { resetTrash } from '@/scripts/desktop/trash-store';
import {
  PREFERENCE_KEYS,
  PREFERENCE_OPTIONS,
  defaultPreferences,
  type PreferenceKey,
  type Preferences,
} from '@/data/preferences';

/**
 * Appli Réglages : chaque groupe de boutons radio pilote une préférence. Les groupes sont
 * désactivés dans le HTML (sans JS, rien ne marcherait) et activés ici. Un changement fait
 * ailleurs (Spotlight, autre onglet) est reflété dans les boutons.
 *
 * Fond d'écran : un seul groupe pour deux préférences. `photo:<id>` = fond « Photo » + cette
 * photo ; les autres valeurs sont celles de `wallpaper`.
 */
const PHOTO_PREFIX = 'photo:';

type FixedKey = Exclude<PreferenceKey, 'photo'>;

function isFixedKey(name: string): name is FixedKey {
  return name in PREFERENCE_OPTIONS;
}

/** Valeur du bouton radio qui représente ce réglage. */
function radioValue(key: FixedKey, preferences: Preferences): string {
  if (key === 'wallpaper' && preferences.wallpaper === 'photo') {
    return `${PHOTO_PREFIX}${preferences.photo}`;
  }
  return preferences[key];
}

function sync(form: HTMLFormElement, preferences: Preferences): void {
  for (const key of Object.keys(PREFERENCE_OPTIONS) as FixedKey[]) {
    const input = form.querySelector<HTMLInputElement>(
      `input[name="${key}"][value="${radioValue(key, preferences)}"]`,
    );
    if (input) input.checked = true;
  }
}

function apply(name: FixedKey, value: string): void {
  if (name === 'wallpaper' && value.startsWith(PHOTO_PREFIX)) {
    setPreference('photo', value.slice(PHOTO_PREFIX.length));
    setPreference('wallpaper', 'photo');
    return;
  }
  const option = PREFERENCE_OPTIONS[name].find((candidate) => candidate === value);
  if (option) setPreference(name, option as Preferences[typeof name]);
}

onScopeLoad(({ root }) => {
  const form = root.querySelector<HTMLFormElement>('[data-settings]');
  if (!form) return;
  const controller = new AbortController();
  const { signal } = controller;
  const status = form.querySelector<HTMLElement>('[data-settings-status]');
  const reset = form.querySelector<HTMLButtonElement>('[data-settings-reset]');

  for (const group of form.querySelectorAll<HTMLFieldSetElement>('[data-settings-group]')) {
    group.disabled = false;
  }
  if (reset) reset.disabled = false;
  const note = form.querySelector<HTMLElement>('[data-settings-nojs]');
  if (note) note.hidden = true;
  sync(form, getPreferences());

  form.addEventListener(
    'change',
    (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.type !== 'radio') return;
      if (!isFixedKey(input.name)) return;
      apply(input.name, input.value);
      if (status) status.textContent = '';
    },
    { signal },
  );

  // Envoyer le formulaire (Entrée dans un champ) ne doit rien recharger.
  form.addEventListener('submit', (event) => event.preventDefault(), { signal });

  reset?.addEventListener(
    'click',
    () => {
      const defaults = defaultPreferences(photoIds());
      for (const key of PREFERENCE_KEYS) {
        setPreference(key, defaults[key] as Preferences[typeof key]);
      }
      // Les icônes jetées ou supprimées du bureau reviennent aussi.
      resetTrash();
      if (status) status.textContent = status.dataset.done ?? '';
    },
    { signal },
  );

  document.addEventListener('site:preferences', (event) => sync(form, event.detail), { signal });

  return () => controller.abort();
});
