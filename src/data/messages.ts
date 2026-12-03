import { getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/locales';
import { typeset } from '@/i18n/typography';

export type Conversation = CollectionEntry<'messages'>['data'];

/** Conversation de l'appli Messages, typographie de la langue appliquée. */
export async function getConversation(locale: Locale): Promise<Conversation> {
  const entry = await getEntry('messages', locale);
  if (!entry) throw new Error(`Conversation manquante : src/content/messages/${locale}.md`);
  const text = (value: string): string => typeset(value, locale);
  return {
    ...entry.data,
    greeting: text(entry.data.greeting),
    questions: entry.data.questions.map(({ question, answer }) => ({
      question: text(question),
      answer: text(answer),
    })),
  };
}
