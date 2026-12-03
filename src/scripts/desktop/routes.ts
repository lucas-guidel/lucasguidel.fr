import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/i18n/locales';
import { ROUTES } from '@/i18n/routes';

/**
 * Pages qui s'ouvrent dans une fenêtre : les applis de `data/apps.ts` (dock, puis Liane et la
 * Corbeille, posées sur le bureau). Les pages légales sont
 * des notes (`/notes/mentions-legales/`…) : elles s'ouvrent dans la fenêtre Notes.
 */
const WINDOW_APPS = [
  'projects',
  'about',
  'notes',
  'messages',
  'contact',
  'settings',
  'vine',
  'trash',
] as const;
export type WindowKey = (typeof WINDOW_APPS)[number];

export function currentLocale(): Locale {
  const lang = document.documentElement.lang;
  return LOCALES.find((locale) => locale === lang) ?? DEFAULT_LOCALE;
}

function withSlash(path: string): string {
  return path.endsWith('/') ? path : `${path}/`;
}

/**
 * Appli qui affiche cette adresse, dans la langue courante. Une étude de cas
 * (`/projets/<slug>/`) s'ouvre dans la fenêtre Projets. `null` : pas une fenêtre d'appli.
 */
export function appForPath(pathname: string, locale: Locale = currentLocale()): WindowKey | null {
  const path = withSlash(pathname);
  return WINDOW_APPS.find((app) => path.startsWith(ROUTES[app][locale])) ?? null;
}

export function isHomePath(pathname: string, locale: Locale = currentLocale()): boolean {
  return withSlash(pathname) === ROUTES.home[locale];
}

export function homePath(locale: Locale = currentLocale()): string {
  return ROUTES.home[locale];
}

export function appPath(app: WindowKey, locale: Locale = currentLocale()): string {
  return ROUTES[app][locale];
}

/** Chemin de la page dans chaque langue, lu sur `<body data-paths>` (posé par le layout). */
export type LocalizedPaths = Partial<Record<Locale, string>>;

export function readPaths(body: HTMLElement): LocalizedPaths {
  try {
    const parsed: unknown = JSON.parse(body.dataset.paths ?? '{}');
    if (typeof parsed !== 'object' || parsed === null) return {};
    const paths: LocalizedPaths = {};
    for (const locale of LOCALES) {
      const value: unknown = Reflect.get(parsed, locale);
      if (typeof value === 'string') paths[locale] = value;
    }
    return paths;
  } catch {
    return {};
  }
}
