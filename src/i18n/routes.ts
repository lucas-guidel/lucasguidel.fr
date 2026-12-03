import type { Locale } from './locales';

/** Chemin de chaque page dans chaque langue. Les segments peuvent être traduits. */
export const ROUTES = {
  home: { fr: '/', en: '/en/' },
  projects: { fr: '/projets/', en: '/en/projects/' },
  about: { fr: '/a-propos/', en: '/en/about/' },
  notes: { fr: '/notes/', en: '/en/notes/' },
  messages: { fr: '/messages/', en: '/en/messages/' },
  contact: { fr: '/contact/', en: '/en/contact/' },
  settings: { fr: '/reglages/', en: '/en/settings/' },
  vine: { fr: '/liane/', en: '/en/vine/' },
  trash: { fr: '/corbeille/', en: '/en/trash/' },
  /** Pages légales : des notes de l'appli Notes, chacune avec son adresse. */
  legal: { fr: '/notes/mentions-legales/', en: '/en/notes/legal-notice/' },
  privacy: { fr: '/notes/confidentialite/', en: '/en/notes/privacy/' },
} as const satisfies Record<string, Record<Locale, string>>;

export type RouteKey = keyof typeof ROUTES;

/** Pages présentes dans la navigation principale, dans l'ordre d'affichage. */
export const NAV_ROUTES = ['projects', 'about', 'contact'] as const satisfies readonly RouteKey[];
