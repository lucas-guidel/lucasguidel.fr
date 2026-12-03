import type { ImageMetadata } from 'astro';
import type { Locale } from '@/i18n/locales';

/**
 * Photos de fond d'écran déposées dans `src/assets/wallpaper/` (voir LISEZMOI), dans l'ordre des
 * noms de fichier. Chacune est un choix dans Réglages ; à partir de deux, le « Carrousel » les
 * fait défiler dans un ordre aléatoire.
 */
const images = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/wallpaper/*.{avif,jpg,jpeg,png,webp}',
  { eager: true },
);

export interface WallpaperPhoto {
  /** Nom du fichier sans extension (`01-canopee`) : valeur de la préférence `photo`. */
  id: string;
  image: ImageMetadata;
}

/** Nom affiché dans Réglages. Sans entrée ici, le nom vient du fichier (`07-brume` -> « Brume »). */
const LABELS: Record<string, Record<Locale, string>> = {
  '01-canopee': { fr: 'Canopée', en: 'Canopy' },
  '02-sous-bois': { fr: 'Sous-bois', en: 'Undergrowth' },
  '03-cascades': { fr: 'Cascades', en: 'Waterfalls' },
  '04-gorge': { fr: 'Gorge', en: 'Gorge' },
  '05-karst': { fr: 'Karst', en: 'Karst' },
  '06-vallee': { fr: 'Vallée', en: 'Valley' },
  '07-brume': { fr: 'Brume', en: 'Mist' },
  '08-lagon': { fr: 'Lagon', en: 'Lagoon' },
};

export const WALLPAPER_PHOTOS: WallpaperPhoto[] = Object.keys(images)
  .sort()
  .flatMap((path) => {
    const image = images[path]?.default;
    const id =
      path
        .split('/')
        .pop()
        ?.replace(/\.\w+$/, '') ?? '';
    return image && id ? [{ id, image }] : [];
  });

export const WALLPAPER_PHOTO_IDS: string[] = WALLPAPER_PHOTOS.map(({ id }) => id);

export function photoLabel(id: string, locale: Locale): string {
  const label = LABELS[id]?.[locale];
  if (label) return label;
  const words = id.replace(/^\d+-/, '').replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
