import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const MONTH = z.string().regex(/^\d{4}-\d{2}$/, 'Format attendu : AAAA-MM');

/** Un projet = un fichier Markdown par langue : `projects/fr/<slug>.md` et `projects/en/<slug>.md`. */
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '{fr,en}/**/*.md' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        summary: z.string(),
        role: z.string(),
        start: MONTH,
        /** Absent : projet en cours. */
        end: MONTH.optional(),
        tools: z.array(z.string()).default([]),
        /** Liens externes : site en ligne, dépôt de code, Behance… */
        /** Sources : adresse complète, ou chemin d'un fichier de `public/` (`/documents/…pdf`). */
        links: z
          .array(z.object({ label: z.string(), url: z.url().or(z.string().regex(/^\/(?!\/)/)) }))
          .default([]),
        cover: image().optional(),
        coverAlt: z.string().optional(),
        /** Catégorie (filtres de l'appli Projets) : SAÉ et cours, stage ou commande, projet perso. */
        category: z.enum(['university', 'professional', 'personal']),
        /** Affiché à la une sur l'accueil. */
        featured: z.boolean().default(false),
        /** Ordre d'affichage croissant. */
        order: z.number().int().default(100),
        /** Projet modèle, à remplacer : marqué « Modèle » sur le site. */
        template: z.boolean().default(false),
      })
      .refine((data) => !data.cover || data.coverAlt, {
        message: 'coverAlt est obligatoire quand cover est renseigné',
        path: ['coverAlt'],
      }),
});

/** Page À propos = un fichier par langue : `about/fr.md` et `about/en.md`. La bio est le corps du fichier. */
const about = defineCollection({
  loader: glob({ base: './src/content/about', pattern: '{fr,en}.md' }),
  schema: ({ image }) =>
    z
      .object({
        photo: image().optional(),
        photoAlt: z.string().optional(),
        /** Parcours : formations et expériences, placées sur un axe des temps commun. */
        timeline: z.array(
          z.object({
            title: z.string(),
            place: z.string(),
            kind: z.enum(['education', 'experience']),
            start: MONTH,
            /** Absent : en cours. */
            end: MONTH.optional(),
            detail: z.string().optional(),
          }),
        ),
        /** Groupes de compétences, ex. « Je conçois » / « Je code ». */
        skills: z.array(
          z.object({
            group: z.string(),
            items: z.array(z.string()),
            tools: z.array(z.string()).default([]),
          }),
        ),
        languages: z.array(z.object({ name: z.string(), level: z.string() })).default([]),
        /** Contenu encore partiellement fictif : la page l'indique. */
        template: z.boolean().default(false),
      })
      .refine((data) => !data.photo || data.photoAlt, {
        message: 'photoAlt est obligatoire quand photo est renseignée',
        path: ['photoAlt'],
      }),
});

const DAY = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format attendu : AAAA-MM-JJ');

/** Notes (appli Notes) : un fichier par note et par langue, `notes/fr/<slug>.md` et `notes/en/<slug>.md`. */
const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '{fr,en}/**/*.md' }),
  schema: z.object({
    title: z.string(),
    date: DAY,
    /** Épinglée : toujours en tête de liste, ouverte en premier (note de bienvenue). */
    pinned: z.boolean().default(false),
    /** Note modèle, à remplacer : marquée « Modèle » sur le site. */
    template: z.boolean().default(false),
  }),
});

/** Appli Messages : `messages/fr.md` et `messages/en.md`, la conversation dans l'en-tête. */
const messages = defineCollection({
  loader: glob({ base: './src/content/messages', pattern: '{fr,en}.md' }),
  schema: z.object({
    /** Premier message de Lucas, affiché d'emblée. */
    greeting: z.string(),
    /** Questions proposées au visiteur et réponses de Lucas, dans l'ordre d'affichage. */
    questions: z
      .array(z.object({ question: z.string(), answer: z.string() }))
      .min(1, 'Au moins une question'),
    template: z.boolean().default(false),
  }),
});

/**
 * Pages légales : `legal/<langue>/legal.md` (mentions légales) et `legal/<langue>/privacy.md`
 * (confidentialité). Affichées comme des notes dans l'appli Notes (groupe « Informations
 * légales »), ouvertes aussi depuis le menu LG et À propos de Lucas. Intertitres en `###`.
 */
const legal = defineCollection({
  loader: glob({ base: './src/content/legal', pattern: '{fr,en}/{legal,privacy}.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Date de la dernière mise à jour, affichée en tête de page. */
    updated: DAY,
  }),
});

/**
 * Corbeille : des fichiers « clins d'œil », un par fichier Markdown et par langue
 * (`trash/<langue>/<nom>.md`, même nom dans les deux langues). Le corps est l'aperçu du fichier.
 */
const trash = defineCollection({
  loader: glob({ base: './src/content/trash', pattern: '{fr,en}/**/*.md' }),
  schema: z.object({
    /** Nom du fichier affiché, avec son extension (elle s'affiche sur l'icône). */
    name: z.string(),
    /** Date à laquelle il a été « jeté ». */
    deleted: DAY,
    /** Ordre d'affichage croissant. */
    order: z.number().int().default(100),
  }),
});

export const collections = { projects, about, notes, messages, legal, trash };
