// Image de partage (Open Graph, 1200 x 630) de chaque langue dans public/og/, sans navigateur :
// la scène est dessinée en SVG (textes convertis en contours avec la vraie police Geist), puis
// convertie en PNG par sharp. Textes et couleurs viennent du site : dictionnaires, tokens, CNAME.
// La scène reprend le bureau : fond « Nuit », une fenêtre en verre, le dock.
// À relancer après un changement d'accroche, de couleurs ou de police : `npm run og`.
import { mkdir, readFile } from 'node:fs/promises';
import * as fontkit from 'fontkit';
import sharp from 'sharp';
import { decompress } from 'wawoff2';
import { typeset } from '../src/i18n/typography.ts';
import { UI } from '../src/i18n/ui.ts';

const WIDTH = 1200;
const HEIGHT = 630;
const LOCALES = Object.keys(UI);
const FONT_FILE = 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2';

// ---------- Sources du site ----------

/** Couleurs lues dans tokens.css : une seule source de vérité. */
async function readColors() {
  const css = await readFile('src/styles/tokens.css', 'utf8');
  const colors = {};
  // `--color-leaf-300` -> `leaf-300` ; `--light-close` (pastilles) -> `light-close`.
  for (const [, name, value] of css.matchAll(/--(?:color-)?([\w-]+):\s*(#[0-9a-f]{6})/gi)) {
    colors[name] ??= value;
  }
  return colors;
}

const domain = (await readFile('public/CNAME', 'utf8')).trim();
const colors = await readColors();
const font = fontkit.create(Buffer.from(await decompress(await readFile(FONT_FILE))));

// ---------- Texte en contours ----------

const STYLES = {
  title: { wght: 600, size: 22, tracking: 0 },
  name: { wght: 600, size: 96, tracking: -0.035 },
  lead: { wght: 400, size: 32, tracking: -0.005 },
  url: { wght: 500, size: 24, tracking: 0 },
};
const instances = Object.fromEntries(
  Object.entries(STYLES).map(([key, { wght }]) => [key, font.getVariation({ wght })]),
);

function measure(text, style) {
  const { size, tracking } = STYLES[style];
  const run = instances[style].layout(text);
  const scale = size / instances[style].unitsPerEm;
  return run.positions.reduce(
    (sum, position) => sum + position.xAdvance * scale + tracking * size,
    0,
  );
}

/** Une ligne de texte en un seul tracé SVG, ligne de base en (x, y). */
function textPath(text, style, x, y, fill) {
  const { size, tracking } = STYLES[style];
  const instance = instances[style];
  const run = instance.layout(text);
  const scale = size / instance.unitsPerEm;
  let cursor = x;
  const parts = run.glyphs.map((glyph, index) => {
    const d = glyph.path.scale(scale, -scale).translate(cursor, y).toSVG();
    cursor += run.positions[index].xAdvance * scale + tracking * size;
    return d;
  });
  return `<path fill="${fill}" d="${parts.join(' ')}"/>`;
}

/** Retour à la ligne glouton, mot par mot, sous une largeur maximale. */
function wrap(text, style, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && measure(candidate, style) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// ---------- Scène ----------

function rgba(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${value >> 16}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
}

/** Icône d'appli du dock : tuile en dégradé avec reflet (comme `AppIcon`). */
function appIcon(x, y, size, from, to) {
  const id = `icon-${x}`;
  return `
  <linearGradient id="${id}" x1="0" y1="0" x2="0.4" y2="1">
    <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
  </linearGradient>
  <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.24}" fill="url(#${id})"/>
  <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${size * 0.24}" fill="url(#icon-sheen)"/>`;
}

function scene(locale) {
  const t = (key) => typeset(UI[locale][key], locale);
  const win = { x: (WIDTH - 760) / 2, y: 64, w: 760, h: 400, r: 30 };
  const left = win.x + 56;
  // Première phrase de l'accroche seulement : la fenêtre dessinée en tient trois lignes au plus.
  const [firstSentence = ''] = t('home.lead').split(/(?<=\.)\s+/);
  const lead = wrap(firstSentence, 'lead', win.w - 112);

  // Textes posés depuis le bas de la fenêtre.
  let baseline = win.y + win.h - 52;
  const blocks = [textPath(domain, 'url', left, baseline, colors['leaf-300'])];
  baseline -= 58;
  for (const line of [...lead].reverse()) {
    blocks.push(textPath(line, 'lead', left, baseline, colors['graphite-200']));
    baseline -= 42;
  }
  baseline -= 22;
  blocks.push(textPath(t('home.title'), 'name', left, baseline, colors.white));

  const title = t('desktop.name');
  const titleX = win.x + win.w / 2 - measure(title, 'title') / 2;
  blocks.push(textPath(title, 'title', titleX, win.y + 41, rgba(colors.white, 0.75)));

  const icon = 76;
  const gap = 18;
  const icons = [
    [colors['leaf-200'], colors['leaf-600']],
    [colors.white, colors['graphite-300']],
    [colors['leaf-400'], colors['leaf-800']],
    [colors['graphite-300'], colors['graphite-700']],
  ];
  const dockW = icons.length * icon + (icons.length - 1) * gap + 2 * 14;
  const dock = { x: WIDTH / 2 - dockW / 2, y: HEIGHT - icon - 2 * 14 - 22, w: dockW, h: icon + 28 };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
  <defs>
    <linearGradient id="wallpaper" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="-0.4" stop-color="${colors['leaf-800']}"/>
      <stop offset="0.55" stop-color="${colors['graphite-950']}"/>
      <stop offset="1" stop-color="${colors.black}"/>
    </linearGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="90"/></filter>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="26"/></filter>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${rgba(colors.white, 0.1)}"/>
      <stop offset="0.4" stop-color="${rgba(colors.white, 0.02)}"/>
      <stop offset="0.7" stop-color="${rgba(colors.white, 0)}"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${rgba(colors.white, 0.6)}"/>
      <stop offset="0.25" stop-color="${rgba(colors.white, 0.14)}"/>
      <stop offset="0.55" stop-color="${rgba(colors.white, 0.05)}"/>
      <stop offset="1" stop-color="${rgba(colors.white, 0.4)}"/>
    </linearGradient>
    <radialGradient id="icon-sheen" cx="25%" cy="0%" r="90%">
      <stop offset="0" stop-color="${rgba(colors.white, 0.45)}"/>
      <stop offset="0.6" stop-color="${rgba(colors.white, 0)}"/>
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#wallpaper)"/>
  <g filter="url(#glow)">
    <circle cx="1060" cy="620" r="300" fill="${rgba(colors['leaf-600'], 0.65)}"/>
    <circle cx="90" cy="-20" r="230" fill="${rgba(colors['leaf-400'], 0.32)}"/>
    <circle cx="980" cy="160" r="120" fill="${rgba(colors['leaf-300'], 0.25)}"/>
  </g>

  <rect x="${win.x}" y="${win.y + 24}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="rgba(0,0,0,0.6)" filter="url(#shadow)"/>
  <rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="${rgba(colors['graphite-900'], 0.78)}"/>
  <rect x="${win.x}" y="${win.y}" width="${win.w}" height="${win.h}" rx="${win.r}" fill="url(#sheen)"/>
  <rect x="${win.x + 0.75}" y="${win.y + 0.75}" width="${win.w - 1.5}" height="${win.h - 1.5}" rx="${win.r}" fill="none" stroke="url(#rim)" stroke-width="1.5"/>
  <line x1="${win.x}" y1="${win.y + 66}" x2="${win.x + win.w}" y2="${win.y + 66}" stroke="${rgba(colors.white, 0.08)}"/>
  <circle cx="${win.x + 32}" cy="${win.y + 33}" r="8" fill="${colors['light-close']}"/>
  <circle cx="${win.x + 58}" cy="${win.y + 33}" r="8" fill="${colors['light-minimize']}"/>
  <circle cx="${win.x + 84}" cy="${win.y + 33}" r="8" fill="${colors['light-maximize']}"/>
  ${blocks.join('\n  ')}

  <rect x="${dock.x}" y="${dock.y}" width="${dock.w}" height="${dock.h}" rx="34" fill="${rgba(colors['graphite-800'], 0.55)}"/>
  <rect x="${dock.x}" y="${dock.y}" width="${dock.w}" height="${dock.h}" rx="34" fill="url(#sheen)"/>
  <rect x="${dock.x + 0.75}" y="${dock.y + 0.75}" width="${dock.w - 1.5}" height="${dock.h - 1.5}" rx="34" fill="none" stroke="url(#rim)" stroke-width="1.5"/>
  ${icons.map(([from, to], index) => appIcon(dock.x + 14 + index * (icon + gap), dock.y + 14, icon, from, to)).join('')}
</svg>`;
}

await mkdir('public/og', { recursive: true });
for (const locale of LOCALES) {
  await sharp(Buffer.from(scene(locale)))
    .png()
    .toFile(`public/og/${locale}.png`);
  console.log(`public/og/${locale}.png`);
}
