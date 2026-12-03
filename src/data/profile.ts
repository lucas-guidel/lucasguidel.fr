import type { Locale } from '@/i18n/locales';

interface Profile {
  name: string;
  email: string;
  /** URL complète. `null` tant qu'elle n'est pas renseignée : le lien est alors masqué partout. */
  linkedin: string | null;
  github: string | null;
  /** Chemin du PDF déposé dans `public/` (ex. `/cv-lucas-guidel.pdf`), par langue. */
  cv: Record<Locale, string | null>;
}

export const PROFILE: Profile = {
  name: 'Lucas Guidel',
  email: 'lucas.guidel07@gmail.com',
  linkedin: 'https://www.linkedin.com/in/lucas-guidel-4754a8390',
  github: 'https://github.com/lucas-guidel',
  cv: { fr: '/cv-lucas-guidel.pdf', en: '/cv-lucas-guidel.pdf' },
};
