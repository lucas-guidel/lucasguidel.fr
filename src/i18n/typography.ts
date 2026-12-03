import type { Locale } from './locales';

/** Espace insécable : avant les deux-points en français. */
const NBSP = ' ';
/** Espace fine insécable : avant `; ! ?` et à l'intérieur des guillemets « ». */
const NNBSP = ' ';

/**
 * Typographie de texte brut (pas de HTML) : apostrophes typographiques dans toutes les langues ;
 * en français, espaces insécables devant la ponctuation haute, pour qu'un « : » ou un « ? » ne se
 * retrouve jamais seul en début de ligne.
 */
export function typeset(text: string, locale: Locale): string {
  const withApostrophes = text.replace(/'/g, '’');
  if (locale !== 'fr') return withApostrophes;
  return withApostrophes
    .replace(/ :/g, `${NBSP}:`)
    .replace(/ ([;!?])/g, `${NNBSP}$1`)
    .replace(/« /g, `«${NNBSP}`)
    .replace(/ »/g, `${NNBSP}»`);
}
