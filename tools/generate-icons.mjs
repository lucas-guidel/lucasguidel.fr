// Génère favicon.ico (32 x 32), apple-touch-icon.png (180 x 180) et logo.png (1200 x 1200, vignette
// préférée des moteurs de recherche, voir StructuredData.astro) à partir de public/favicon.svg.
// À relancer après toute modification du favicon : `npm run icons`.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const SOURCE = 'public/favicon.svg';
/** Densité de rendu du SVG : assez haute pour un rendu net avant réduction. */
const SVG_DENSITY = 384;

const svg = await readFile(SOURCE);
const png = (size) => sharp(svg, { density: SVG_DENSITY }).resize(size, size).png().toBuffer();

/** Fond des coins (transparents dans le SVG) : le noir vert du bas de la tuile. */
const TILE_BACKGROUND = '#0b100d';

// iOS arrondit lui-même les coins et noircit la transparence : coins remplis du fond de la tuile.
const appleIcon = await sharp(svg, { density: SVG_DENSITY })
  .resize(180, 180)
  .flatten({ background: TILE_BACKGROUND })
  .png()
  .toBuffer();
await writeFile('public/apple-touch-icon.png', appleIcon);

// Logo carré pour les moteurs de recherche : la tuile entière, coins remplis.
const logo = await sharp(svg, { density: 3000 })
  .resize(1200, 1200)
  .flatten({ background: TILE_BACKGROUND })
  .png()
  .toBuffer();
await writeFile('public/logo.png', logo);

// Un .ico peut contenir directement un PNG : en-tête (6 octets) + une entrée (16 octets) + l'image.
const icon = await png(32);
const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0); // réservé
header.writeUInt16LE(1, 2); // type : icône
header.writeUInt16LE(1, 4); // nombre d'images
const entry = Buffer.alloc(16);
entry.writeUInt8(32, 0); // largeur
entry.writeUInt8(32, 1); // hauteur
entry.writeUInt16LE(1, 4); // plans de couleur
entry.writeUInt16LE(32, 6); // bits par pixel
entry.writeUInt32LE(icon.length, 8); // taille de l'image
entry.writeUInt32LE(header.length + entry.length, 12); // position de l'image
await writeFile('public/favicon.ico', Buffer.concat([header, entry, icon]));

console.log('public/apple-touch-icon.png, public/favicon.ico et public/logo.png générés');
