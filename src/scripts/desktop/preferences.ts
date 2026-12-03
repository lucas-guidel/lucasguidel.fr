/**
 * Réglages du visiteur, côté client. Le script en ligne du layout (`PreferencesBoot`) les a déjà
 * posés sur `<html>` avant l'affichage ; ce module les modifie (appli Réglages, Spotlight), les
 * enregistre (`localStorage`, en try/catch : navigation privée, stockage bloqué) et fait suivre
 * le thème du système en mode automatique.
 */
import {
  PREFERENCE_ATTRIBUTES,
  PREFERENCE_KEYS,
  PREFERENCES_STORAGE_KEY,
  defaultPreferences,
  preferenceOptions,
  type PreferenceKey,
  type Preferences,
} from '@/data/preferences';

declare global {
  interface DocumentEventMap {
    'site:preferences': CustomEvent<Preferences>;
  }
}

const LIGHT_SCHEME = window.matchMedia('(prefers-color-scheme: light)');
const root = document.documentElement;

/** Identifiants des photos de fond d'écran, lus sur les images rendues par `Wallpaper`. */
export function photoIds(): string[] {
  return [...document.querySelectorAll<HTMLElement>('[data-wallpaper-image]')].flatMap((photo) =>
    photo.dataset.photoId ? [photo.dataset.photoId] : [],
  );
}

let options: Record<PreferenceKey, readonly string[]> | undefined;
let defaults: Preferences | undefined;

function isOption<K extends PreferenceKey>(key: K, value: unknown): value is Preferences[K] {
  options ??= preferenceOptions(photoIds());
  return typeof value === 'string' && options[key].includes(value);
}

function readAttribute<K extends PreferenceKey>(key: K): Preferences[K] {
  const value = root.dataset[PREFERENCE_ATTRIBUTES[key]];
  if (isOption(key, value)) return value;
  // Attribut absent ou inconnu : valeur par défaut.
  defaults ??= defaultPreferences(photoIds());
  return defaults[key];
}

export function getPreferences(): Preferences {
  return {
    theme: readAttribute('theme'),
    accent: readAttribute('accent'),
    wallpaper: readAttribute('wallpaper'),
    clockFont: readAttribute('clockFont'),
    clockColor: readAttribute('clockColor'),
    icons: readAttribute('icons'),
    sound: readAttribute('sound'),
    textSize: readAttribute('textSize'),
    contrast: readAttribute('contrast'),
    motion: readAttribute('motion'),
    transparency: readAttribute('transparency'),
    links: readAttribute('links'),
    photo: readAttribute('photo'),
  };
}

/** Thème réellement affiché (le mode automatique suit le système). */
export function resolvedTheme(): 'light' | 'dark' {
  return root.dataset.theme === 'light' ? 'light' : 'dark';
}

function applyTheme(): void {
  const choice = readAttribute('theme');
  root.dataset.theme = choice === 'auto' ? (LIGHT_SCHEME.matches ? 'light' : 'dark') : choice;
  // Barre du navigateur mobile : couleur du fond d'écran du thème.
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = getComputedStyle(root).getPropertyValue('--surface-wallpaper').trim();
}

function persist(preferences: Preferences): void {
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    // Stockage indisponible : le réglage vaut pour cette page seulement.
  }
}

export function setPreference<K extends PreferenceKey>(key: K, value: Preferences[K]): void {
  if (!isOption(key, value)) return;
  root.dataset[PREFERENCE_ATTRIBUTES[key]] = value;
  if (key === 'theme') applyTheme();
  const preferences = getPreferences();
  persist(preferences);
  document.dispatchEvent(new CustomEvent('site:preferences', { detail: preferences }));
}

export function initPreferences(): void {
  applyTheme();
  LIGHT_SCHEME.addEventListener('change', () => {
    if (readAttribute('theme') !== 'auto') return;
    applyTheme();
    document.dispatchEvent(new CustomEvent('site:preferences', { detail: getPreferences() }));
  });
  // Un autre onglet a changé un réglage : on suit.
  window.addEventListener('storage', (event) => {
    if (event.key !== PREFERENCES_STORAGE_KEY || event.newValue === null) return;
    try {
      const saved: unknown = JSON.parse(event.newValue);
      if (typeof saved !== 'object' || saved === null) return;
      for (const key of PREFERENCE_KEYS) {
        const value: unknown = Reflect.get(saved, key);
        if (isOption(key, value)) root.dataset[PREFERENCE_ATTRIBUTES[key]] = value;
      }
      applyTheme();
      document.dispatchEvent(new CustomEvent('site:preferences', { detail: getPreferences() }));
    } catch {
      // Valeur illisible : ignorée.
    }
  });
}
