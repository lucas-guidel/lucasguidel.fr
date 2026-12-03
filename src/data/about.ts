import { getEntry, type CollectionEntry } from 'astro:content';
import type { Locale } from '@/i18n/locales';
import { typeset } from '@/i18n/typography';

export type About = CollectionEntry<'about'>;
type TimelineEntry = About['data']['timeline'][number];

/** Une ligne du parcours, placée sur l'axe : `from` et `to` en fraction de la largeur (0 à 1). */
export interface PlacedEntry extends TimelineEntry {
  from: number;
  to: number;
}

export interface TimelineLayout {
  entries: PlacedEntry[];
  /** Graduations de la règle : 1er janvier de chaque année, en fraction de la largeur. */
  years: { year: number; at: number }[];
}

/** Contenu de la page À propos, avec la typographie de la langue appliquée aux textes de l'en-tête. */
export async function getAbout(locale: Locale): Promise<About> {
  const entry = await getEntry('about', locale);
  if (!entry) throw new Error(`Contenu « À propos » manquant : src/content/about/${locale}.md`);

  const text = (value: string): string => typeset(value, locale);
  const { data } = entry;
  return {
    ...entry,
    data: {
      ...data,
      ...(data.photoAlt !== undefined && { photoAlt: text(data.photoAlt) }),
      timeline: data.timeline.map((line) => ({
        ...line,
        title: text(line.title),
        place: text(line.place),
        ...(line.detail !== undefined && { detail: text(line.detail) }),
      })),
      skills: data.skills.map((group) => ({
        ...group,
        group: text(group.group),
        items: group.items.map(text),
      })),
      languages: data.languages.map(({ name, level }) => ({
        name: text(name),
        level: text(level),
      })),
    },
  };
}

/** Mois en cours au moment du build (AAAA-MM), pour les lignes sans date de fin. */
export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/** « 2025-09 » -> nombre de mois depuis l'an 0, pour calculer des écarts. */
function monthIndex(isoMonth: string): number {
  const [year = 0, month = 1] = isoMonth.split('-').map(Number);
  return year * 12 + (month - 1);
}

/**
 * Place chaque ligne du parcours sur un axe des temps commun, du 1er janvier de la première
 * année au 1er janvier qui suit la dernière date : la position et la longueur de chaque barre
 * sont proportionnelles aux vraies dates. Lignes triées de la plus récente à la plus ancienne.
 */
export function layoutTimeline(timeline: TimelineEntry[], now: string): TimelineLayout {
  const spans = timeline.map((entry) => ({
    entry,
    start: monthIndex(entry.start),
    // +1 : une date de fin inclut le mois entier.
    end: monthIndex(entry.end ?? now) + 1,
  }));
  if (spans.length === 0) return { entries: [], years: [] };

  const firstYear = Math.floor(Math.min(...spans.map(({ start }) => start)) / 12);
  const lastYear = Math.ceil(Math.max(...spans.map(({ end }) => end)) / 12);
  const axisStart = firstYear * 12;
  const range = lastYear * 12 - axisStart;
  const toFraction = (month: number): number => (month - axisStart) / range;

  const entries = spans
    .sort((a, b) => b.start - a.start)
    .map(({ entry, start, end }) => ({ ...entry, from: toFraction(start), to: toFraction(end) }));

  const years = Array.from({ length: lastYear - firstYear }, (_, offset) => {
    const year = firstYear + offset;
    return { year, at: toFraction(year * 12) };
  });

  return { entries, years };
}
