import { getCollection, type CollectionEntry } from 'astro:content';
import { LOCALES, type Locale } from '@/i18n/locales';
import { ROUTES } from '@/i18n/routes';
import { typeset } from '@/i18n/typography';

export type Project = CollectionEntry<'projects'>;

/** L'id d'une entrée est « fr/mon-projet » : le slug est la partie après la langue. */
export function projectSlug(project: Project): string {
  return project.id.split('/').slice(1).join('/');
}

export function projectPath(slug: string, locale: Locale): string {
  return `${ROUTES.projects[locale]}${slug}/`;
}

/** Applique la typographie de la langue aux textes affichés (titre, résumé, rôle, liens). */
function typesetProject(project: Project, locale: Locale): Project {
  const { data } = project;
  return {
    ...project,
    data: {
      ...data,
      title: typeset(data.title, locale),
      summary: typeset(data.summary, locale),
      role: typeset(data.role, locale),
      ...(data.coverAlt !== undefined && { coverAlt: typeset(data.coverAlt, locale) }),
      links: data.links.map((link) => ({ ...link, label: typeset(link.label, locale) })),
    },
  };
}

let translationsChecked = false;

/**
 * Signale au build un projet présent dans une seule langue : il manquerait à l'autre version
 * du site sans autre avertissement. Vérifié une fois par build.
 */
async function warnMissingTranslations(): Promise<void> {
  if (translationsChecked) return;
  translationsChecked = true;

  const entries = await getCollection('projects');
  const slugs = new Set(entries.map(projectSlug));
  for (const slug of slugs) {
    const missing = LOCALES.filter(
      (locale) => !entries.some(({ id }) => id === `${locale}/${slug}`),
    );
    for (const locale of missing) {
      console.warn(
        `[projets] « ${slug} » n'a pas de version ${locale} : créer src/content/projects/${locale}/${slug}.md`,
      );
    }
  }
}

export async function getProjects(
  locale: Locale,
  { featuredOnly = false }: { featuredOnly?: boolean } = {},
): Promise<Project[]> {
  await warnMissingTranslations();
  const entries = await getCollection(
    'projects',
    ({ id, data }) => id.startsWith(`${locale}/`) && (!featuredOnly || data.featured),
  );
  return entries
    .sort((a, b) => a.data.order - b.data.order || b.data.start.localeCompare(a.data.start))
    .map((entry) => typesetProject(entry, locale));
}

/** Chemins du même projet dans chaque langue où il existe (pour hreflang et la bascule de langue). */
export async function projectPaths(slug: string): Promise<Partial<Record<Locale, string>>> {
  const entries = await getCollection('projects');
  const paths: Partial<Record<Locale, string>> = {};
  for (const locale of LOCALES) {
    if (entries.some((entry) => entry.id === `${locale}/${slug}`)) {
      paths[locale] = projectPath(slug, locale);
    }
  }
  return paths;
}
