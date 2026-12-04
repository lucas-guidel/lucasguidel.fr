/**
 * Disposition par défaut du bureau (ordinateur), choisie par Lucas : colonne 0 = la plus à
 * droite, ligne 0 = en haut. Les applis en bloc à droite, `cv.pdf` à part en haut, et seulement
 * les projets listés ici en dossiers (les autres restent dans l'appli Projets). Clés : `app-<id>`,
 * `cv`, `project-<slug>` (nom du fichier du projet, sans `.md`).
 */
export interface DesktopCell {
  col: number;
  row: number;
}

export const DESKTOP_LAYOUT: Readonly<Record<string, DesktopCell>> = {
  'app-contact': { col: 0, row: 0 },
  'app-about': { col: 1, row: 0 },
  'app-projects': { col: 2, row: 0 },
  'app-notes': { col: 0, row: 1 },
  'app-settings': { col: 1, row: 1 },
  'app-vine': { col: 0, row: 2 },
  'app-messages': { col: 1, row: 2 },
  cv: { col: 6, row: 0 },
  'project-portfolio': { col: 5, row: 1 },
  'project-r205-soccer-district': { col: 5, row: 2 },
  'project-sae-203-montagnes': { col: 4, row: 2 },
  'project-sae-103-mojo-tunes': { col: 5, row: 3 },
  'project-sae-202-last-signal': { col: 4, row: 3 },
};

/** Le projet a-t-il son dossier sur le bureau ? */
export const onDesktop = (slug: string): boolean => `project-${slug}` in DESKTOP_LAYOUT;
