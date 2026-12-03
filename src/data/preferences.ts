/**
 * Réglages du visiteur (appli Réglages) : valeurs possibles et valeurs par défaut. Partagé par
 * le rendu (vue Réglages, script en ligne du layout) et le script client (`desktop/preferences.ts`).
 * Chaque valeur devient un attribut de `<html>` (`data-theme`, `data-accent`, `data-icons`…) lu par
 * les tokens et les composants.
 *
 * `photo` (la photo choisie pour le fond « Photo ») dépend des fichiers de
 * `src/assets/wallpaper/` : ses valeurs possibles sont les identifiants des photos.
 */

export const PREFERENCE_OPTIONS = {
  theme: ['auto', 'light', 'dark'],
  accent: ['leaf', 'sky', 'mint', 'lavender', 'amber', 'rose', 'graphite'],
  wallpaper: ['carousel', 'photo', 'night', 'dawn'],
  clockFont: ['serif', 'sans', 'rounded', 'mono'],
  clockColor: ['default', 'leaf', 'sky', 'mint', 'lavender', 'amber', 'rose'],
  /** Icônes des applis : assorties à l'accent (identité) ou classiques (en couleurs). */
  icons: ['leaf', 'classic'],
  /** Sons d'effet de l'interface (fenêtres, notifications, corbeille, jeu). */
  sound: ['on', 'off'],
  /* Accessibilité (panneau de la barre de menus et Réglages). La première valeur est celle par
     défaut : rien de changé, les préférences de l'appareil s'appliquent toujours. */
  /** Taille du texte : tout le site s'agrandit (les tailles sont en `rem`). */
  textSize: ['default', 'large', 'larger'],
  /** Contraste renforcé : verre opaque, textes secondaires plus clairs, bords marqués. */
  contrast: ['default', 'more'],
  /** Réduire les animations, en plus du réglage de l'appareil (`prefers-reduced-motion`). */
  motion: ['auto', 'reduce'],
  /** Réduire la transparence : verre opaque, sans flou (comme la qualité allégée). */
  transparency: ['auto', 'reduce'],
  /** Souligner les liens dans le contenu des fenêtres. */
  links: ['default', 'underline'],
} as const;

type FixedKey = keyof typeof PREFERENCE_OPTIONS;
export type PreferenceKey = FixedKey | 'photo';
export type Preferences = { [K in FixedKey]: (typeof PREFERENCE_OPTIONS)[K][number] } & {
  photo: string;
};

export const PREFERENCE_KEYS: readonly PreferenceKey[] = [
  ...(Object.keys(PREFERENCE_OPTIONS) as FixedKey[]),
  'photo',
];

/**
 * Valeurs possibles de chaque réglage, selon les photos disponibles : sans photo, ni « Photo » ni
 * « Carrousel » ; avec une seule, pas de « Carrousel ».
 */
export function preferenceOptions(
  photoIds: readonly string[],
): Record<PreferenceKey, readonly string[]> {
  return {
    ...PREFERENCE_OPTIONS,
    wallpaper: PREFERENCE_OPTIONS.wallpaper.filter(
      (wallpaper) =>
        (wallpaper !== 'photo' || photoIds.length >= 1) &&
        (wallpaper !== 'carousel' || photoIds.length >= 2),
    ),
    photo: photoIds,
  };
}

/** Par défaut : carrousel (dès deux photos), sinon la photo, sinon « Nuit » ; horloge en Fraunces
 * (« Élégante »), la police des titres. */
export function defaultPreferences(photoIds: readonly string[]): Preferences {
  return {
    theme: 'auto',
    accent: 'leaf',
    wallpaper: photoIds.length >= 2 ? 'carousel' : photoIds.length === 1 ? 'photo' : 'night',
    clockFont: 'serif',
    clockColor: 'default',
    icons: 'leaf',
    sound: 'on',
    textSize: 'default',
    contrast: 'default',
    motion: 'auto',
    transparency: 'auto',
    links: 'default',
    photo: photoIds[0] ?? '',
  };
}

/** Clé de stockage (`localStorage`) et nom des attributs posés sur `<html>`. */
export const PREFERENCES_STORAGE_KEY = 'lg:preferences';

export const PREFERENCE_ATTRIBUTES: Record<PreferenceKey, string> = {
  theme: 'themeChoice',
  accent: 'accent',
  wallpaper: 'wallpaper',
  clockFont: 'clockFont',
  clockColor: 'clockColor',
  icons: 'icons',
  sound: 'sound',
  textSize: 'textSize',
  contrast: 'contrast',
  motion: 'motion',
  transparency: 'transparency',
  links: 'links',
  photo: 'wallpaperPhoto',
};
