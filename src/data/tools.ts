import type { ImageMetadata } from 'astro';

/**
 * Logos des outils (À propos, études de cas) : fichiers SVG de `src/assets/tools/`, récupérés sur
 * worldvectorlogo.com à la demande de Lucas. Ils restent la propriété de leurs marques et ne
 * servent qu'à nommer l'outil. Un outil sans logo s'affiche avec son initiale.
 */
const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/tools/*.svg', {
  eager: true,
});

/** Nom tel qu'écrit dans le contenu -> nom du fichier logo. */
const LOGO_FILES: Record<string, string> = {
  HTML: 'html',
  CSS: 'css',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  PHP: 'php',
  MySQL: 'mysql',
  Python: 'python',
  JSON: 'json',
  Markdown: 'markdown',
  'Visual Studio Code': 'vscode',
  Git: 'git',
  GitHub: 'github',
  'Docker Desktop': 'docker',
  'Node.js': 'nodejs',
  Astro: 'astro',
  Prettier: 'prettier',
  phpMyAdmin: 'phpmyadmin',
  Lighthouse: 'lighthouse',
  'Claude Code': 'claude',
  Figma: 'figma',
  Illustrator: 'illustrator',
  Photoshop: 'photoshop',
  Lightroom: 'lightroom',
  'After Effects': 'aftereffects',
  'Premiere Pro': 'premiere',
  Canva: 'canva',
  'Google Drive': 'googledrive',
  'Google Docs': 'googledocs',
  Notion: 'notion',
  Trello: 'trello',
  Pinterest: 'pinterest',
};

export function toolLogo(name: string): ImageMetadata | undefined {
  const file = LOGO_FILES[name];
  return file ? files[`/src/assets/tools/${file}.svg`]?.default : undefined;
}
