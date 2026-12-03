export const LOCALES = ['fr', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'fr';

/** Code de langue au format Open Graph (balise `og:locale`). */
export const OG_LOCALES = {
  fr: 'fr_FR',
  en: 'en_GB',
} as const satisfies Record<Locale, string>;
