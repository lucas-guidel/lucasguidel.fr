import { getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/locales';
import { typeset } from '@/i18n/typography';

/** Les deux pages légales, des notes de l'appli Notes : mentions légales et confidentialité. */
export const LEGAL_DOCS = ['legal', 'privacy'] as const;
export type LegalDoc = (typeof LEGAL_DOCS)[number];

/** Texte d'une page légale dans la langue demandée (`content/legal/<langue>/<doc>.md`). */
export async function getLegal(doc: LegalDoc, locale: Locale): Promise<CollectionEntry<'legal'>> {
  const entry = await getEntry('legal', `${locale}/${doc}`);
  if (!entry) throw new Error(`[légal] content/legal/${locale}/${doc}.md est introuvable`);
  return {
    ...entry,
    data: {
      ...entry.data,
      title: typeset(entry.data.title, locale),
      description: typeset(entry.data.description, locale),
    },
  };
}
