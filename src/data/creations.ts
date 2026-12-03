import type { ImageMetadata } from 'astro';

/**
 * Photos de créations de Lucas (widget « Mes créations » du bureau), déposées dans
 * `src/assets/creations/` (voir LISEZMOI), dans l'ordre des noms de fichier. La légende vient du
 * nom : `02-affiche-festival.jpg` -> « Affiche festival ».
 */
const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/creations/*.{avif,jpg,jpeg,png,webp}',
  { eager: true },
);

export interface Creation {
  image: ImageMetadata;
  caption: string;
}

function caption(path: string): string {
  const words = (path.split('/').pop() ?? '')
    .replace(/\.\w+$/, '')
    .replace(/^\d+-/, '')
    .replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export const CREATIONS: Creation[] = Object.keys(images)
  .sort()
  .flatMap((path) => {
    const image = images[path]?.default;
    return image ? [{ image, caption: caption(path) }] : [];
  });
