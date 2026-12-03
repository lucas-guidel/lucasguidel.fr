import { PROFILE } from '@/data/profile';
import type { Locale } from '@/i18n/locales';
import { ROUTES } from '@/i18n/routes';
import type { UiKey } from '@/i18n/ui';

/** Applis du bureau. L'identifiant choisit l'icône (`AppIcon`) et le libellé. */
export type AppId =
  | 'projects'
  | 'about'
  | 'notes'
  | 'messages'
  | 'contact'
  | 'settings'
  | 'vine'
  | 'trash'
  | 'cv'
  | 'linkedin'
  | 'github';

/** Applis qui s'ouvrent dans une fenêtre du site (une page chacune). */
export type WindowAppId = Extract<
  AppId,
  'projects' | 'about' | 'notes' | 'messages' | 'contact' | 'settings' | 'vine' | 'trash'
>;

export interface DesktopApp {
  id: AppId;
  label: UiKey;
  href: string;
  /** Lien vers un autre site : nouvel onglet. */
  external: boolean;
  /** Fichier à télécharger (CV). */
  download: boolean;
  /** Dans le dock sur mobile aussi (4 places, comme sur l'iPhone) ; sinon, sur l'écran d'accueil. */
  mobileDock: boolean;
}

/** Applis gardées dans le dock sur mobile. */
const MOBILE_DOCK: readonly AppId[] = ['projects', 'about', 'contact', 'cv'];

const LABELS: Record<AppId, UiKey> = {
  projects: 'nav.projects',
  about: 'nav.about',
  notes: 'nav.notes',
  messages: 'nav.messages',
  contact: 'nav.contact',
  settings: 'nav.settings',
  vine: 'nav.vine',
  trash: 'nav.trash',
  cv: 'app.cv',
  linkedin: 'app.linkedin',
  github: 'app.github',
};

function windowApp(id: WindowAppId, locale: Locale): DesktopApp {
  return {
    id,
    label: LABELS[id],
    href: ROUTES[id][locale],
    external: false,
    download: false,
    mobileDock: MOBILE_DOCK.includes(id),
  };
}

/**
 * Applis du site, dans l'ordre du dock. Le CV n'apparaît que lorsque son PDF est renseigné
 * dans `profile.ts`. Sur mobile, seules les applis `mobileDock` restent dans le dock ; les autres
 * (Notes, Messages, Réglages) sont sur l'écran d'accueil.
 */
export function siteApps(locale: Locale): DesktopApp[] {
  const apps = [
    windowApp('projects', locale),
    windowApp('about', locale),
    windowApp('notes', locale),
    windowApp('messages', locale),
    windowApp('contact', locale),
  ];
  const cv = PROFILE.cv[locale];
  if (cv) {
    apps.push({
      id: 'cv',
      label: LABELS.cv,
      href: cv,
      external: false,
      download: true,
      mobileDock: true,
    });
  }
  apps.push(windowApp('settings', locale));
  return apps;
}

/**
 * Applis hors du dock : le jeu Liane et la Corbeille. Sur ordinateur, posées sur le bureau (la
 * Corbeille en bas à droite) ; sur mobile, sur l'écran d'accueil ; partout, dans Spotlight.
 */
export function desktopApps(locale: Locale): DesktopApp[] {
  return [windowApp('vine', locale), windowApp('trash', locale)];
}

/** Liens vers les profils externes renseignés dans `profile.ts`. */
export function externalApps(): DesktopApp[] {
  const links: [AppId, string | null][] = [
    ['linkedin', PROFILE.linkedin],
    ['github', PROFILE.github],
  ];
  return links.flatMap(([id, href]) =>
    href
      ? [{ id, label: LABELS[id], href, external: true, download: false, mobileDock: false }]
      : [],
  );
}
