import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/locales';
import { typeset } from '@/i18n/typography';

export type Note = CollectionEntry<'notes'>;

/** Identifiant d'une note dans la page (ancre) : le nom du fichier. */
export function noteSlug(note: Note): string {
  return note.id.split('/').slice(1).join('-');
}

/** Première phrase du texte, sans Markdown : l'aperçu de la liste. */
function excerpt(body: string | undefined, locale: Locale): string {
  const line =
    (body ?? '')
      .split('\n')
      .map((text) => text.trim())
      .find((text) => text !== '' && !/^[-*#>]/.test(text)) ?? '';
  const plain = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '');
  return typeset(plain, locale);
}

/** Notes de la langue : épinglées d'abord, puis de la plus récente à la plus ancienne. */
export async function getNotes(locale: Locale): Promise<(Note & { excerpt: string })[]> {
  const entries = await getCollection('notes', ({ id }) => id.startsWith(`${locale}/`));
  return entries
    .sort(
      (a, b) =>
        Number(b.data.pinned) - Number(a.data.pinned) || b.data.date.localeCompare(a.data.date),
    )
    .map((entry) => ({
      ...entry,
      data: { ...entry.data, title: typeset(entry.data.title, locale) },
      excerpt: excerpt(entry.body, locale),
    }));
}
