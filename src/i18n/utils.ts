import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales';
import { ROUTES, type RouteKey } from './routes';
import { typeset } from './typography';
import { UI, type UiKey } from './ui';

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** Ramène `Astro.currentLocale` (typé string) à une langue supportée. */
export function toLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export function otherLocales(locale: Locale): Locale[] {
  return LOCALES.filter((candidate) => candidate !== locale);
}

/** Textes d'interface de la langue, mis en forme typographiquement (voir `typography.ts`). */
export function getTranslator(locale: Locale): (key: UiKey) => string {
  const dictionary = UI[locale];
  return (key) => typeset(dictionary[key], locale);
}

export function localizePath(route: RouteKey, locale: Locale): string {
  return ROUTES[route][locale];
}

/** « 2027-04 » -> « avril 2027 » (long) ou « avr. 2027 » (short), dans la langue de la page. */
export function formatMonth(isoMonth: string, locale: Locale, month: 'long' | 'short' = 'long') {
  const date = new Date(`${isoMonth}-01T00:00:00Z`);
  return new Intl.DateTimeFormat(locale, { month, year: 'numeric', timeZone: 'UTC' }).format(date);
}
