/**
 * Icônes du bureau (`DesktopFiles.astro`), rangées sur une grille aimantée : des cases de taille
 * fixe (`--desktop-cell-w` x `--desktop-cell-h`), comptées depuis le coin supérieur droit. On
 * glisse une icône librement ; au lâcher, elle se cale dans la case la plus proche, et si la case
 * est prise, les deux icônes échangent leur place. Pendant le glisser, la case visée est marquée.
 *
 * Un clic sans mouvement ouvre l'icône ; au-delà de `DRAG_THRESHOLD_PX`, c'est un déplacement et
 * le clic est annulé. Les cases sont gardées dans le navigateur (`localStorage`). Ordinateur
 * seulement ; déplacer n'est jamais nécessaire : chaque icône reste un lien.
 *
 * La Corbeille (`data-desktop-pinned`) est fixée dans la case du bas, à droite, et ne se déplace
 * pas. Une icône lâchée sur elle y part (`trash-store.ts`) ; remise, elle reprend une case libre.
 */
import { playSound } from '@/scripts/sound/sounds';
import { getTrash, syncTrashState, trashIcon } from './trash-store';

const STORAGE_KEY = 'lg:desktop-grid';
const DRAG_THRESHOLD_PX = 4;
const DESKTOP = window.matchMedia('(min-width: 64rem)');

interface Cell {
  col: number;
  row: number;
}

/**
 * Disposition par défaut, choisie par Lucas (colonne 0 = la plus à droite, ligne 0 = en haut) :
 * les applis en bloc à droite, `cv.pdf` à part en haut, les dossiers de projets au milieu. Une
 * case enregistrée par le visiteur l'emporte ; une case qui ne tient pas à l'écran est remplacée
 * par la première libre.
 */
const DEFAULT_CELLS: Record<string, Cell> = {
  'app-contact': { col: 0, row: 0 },
  'app-about': { col: 1, row: 0 },
  'app-projects': { col: 2, row: 0 },
  'app-notes': { col: 0, row: 1 },
  'app-settings': { col: 1, row: 1 },
  'app-vine': { col: 0, row: 2 },
  'app-messages': { col: 1, row: 2 },
  cv: { col: 6, row: 0 },
};

/**
 * Dossiers de projets, dans l'ordre des projets : colonne 4 à partir de la ligne 2, l'un sous
 * l'autre ; quand elle est pleine, les colonnes à sa gauche (5, 6 sous `cv.pdf`, 7), puis la 3
 * en dernier recours (collée aux applis). Jamais les colonnes des applis.
 */
const PROJECT_COLUMNS: readonly Cell[] = [
  { col: 4, row: 2 },
  { col: 5, row: 1 },
  { col: 6, row: 1 },
  { col: 7, row: 0 },
  { col: 3, row: 0 },
];

function load(): Record<string, Cell> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    const cells: Record<string, Cell> = {};
    for (const [id, value] of Object.entries(saved)) {
      const col: unknown = Reflect.get(Object(value), 'col');
      const row: unknown = Reflect.get(Object(value), 'row');
      if (Number.isInteger(col) && Number.isInteger(row)) {
        cells[id] = { col: Number(col), row: Number(row) };
      }
    }
    return cells;
  } catch {
    return {};
  }
}

function persist(cells: Record<string, Cell>): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cells));
  } catch {
    // Stockage indisponible : les icônes reprendront leur case au prochain chargement.
  }
}

function rem(name: string, fallback: number): number {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  const base = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  return (Number.isNaN(value) ? fallback : value) * base;
}

export function initDesktopIcons(): void {
  const surface = document.querySelector<HTMLElement>('[data-desktop-icons]');
  if (!surface) return;
  const all = [...surface.querySelectorAll<HTMLElement>('[data-desktop-icon]')];
  const pinned = all.find((icon) => icon.dataset.desktopPinned !== undefined);
  const status = document.querySelector<HTMLElement>('[data-desktop-status]');
  const saved = load();
  let cells: Record<string, Cell> = {};
  /** Icônes posées sur le bureau (ni la corbeille, ni celles qui y sont). */
  let icons: HTMLElement[] = [];

  const idOf = (icon: HTMLElement): string => icon.dataset.desktopIcon ?? '';
  const nameOf = (icon: HTMLElement): string =>
    icon.querySelector('.desktop-file__name')?.firstChild?.textContent?.trim() ?? '';
  const announce = (template: string | undefined, icon: HTMLElement): void => {
    if (status && template) status.textContent = template.replace('{name}', nameOf(icon));
  };

  const grid = (): { cols: number; rows: number; w: number; h: number; box: DOMRect } => {
    const box = surface.getBoundingClientRect();
    const w = rem('--desktop-cell-w', 6.5);
    const h = rem('--desktop-cell-h', 7.5);
    // Les icônes s'arrêtent avant les widgets (à gauche) : jamais d'icône cachée dessous.
    const widgets = document.querySelector<HTMLElement>('[data-desktop-widgets]');
    const left = widgets?.offsetParent ? widgets.getBoundingClientRect().right : box.left;
    return {
      cols: Math.max(1, Math.floor((box.right - Math.max(box.left, left)) / w)),
      rows: Math.max(1, Math.floor(box.height / h)),
      w,
      h,
      box,
    };
  };

  /** Coin supérieur gauche d'une case, dans la surface (colonne 0 = la plus à droite). */
  const origin = (cell: Cell, g: ReturnType<typeof grid>): { x: number; y: number } => ({
    x: g.box.width - (cell.col + 1) * g.w,
    y: cell.row * g.h,
  });

  const key = (cell: Cell): string => `${cell.col}:${cell.row}`;

  /** Première case libre, colonne par colonne depuis la droite, de haut en bas. */
  const firstFree = (taken: Set<string>, g: ReturnType<typeof grid>): Cell => {
    for (let col = 0; col < g.cols; col += 1) {
      for (let row = 0; row < g.rows; row += 1) {
        if (!taken.has(key({ col, row }))) return { col, row };
      }
    }
    return { col: 0, row: 0 };
  };

  const show = (icon: HTMLElement, cell: Cell, g: ReturnType<typeof grid>): void => {
    const { x, y } = origin(cell, g);
    icon.style.setProperty('--icon-x', `${x}px`);
    icon.style.setProperty('--icon-y', `${y}px`);
  };

  /** Case de la corbeille : en bas de la première colonne (à droite). */
  const trashCell = (g: ReturnType<typeof grid>): Cell => ({ col: 0, row: g.rows - 1 });

  /** Range toutes les icônes : case enregistrée si elle tient à l'écran, sinon la première libre. */
  const layout = (): void => {
    const trash = getTrash();
    const gone = new Set([...trash.items, ...trash.deleted]);
    for (const icon of all) {
      if (gone.has(idOf(icon))) icon.dataset.trashed = '';
      else delete icon.dataset.trashed;
    }
    icons = all.filter((icon) => icon !== pinned && !gone.has(idOf(icon)));
    if (!DESKTOP.matches) {
      delete surface.dataset.free;
      return;
    }
    surface.dataset.free = '';
    const g = grid();
    const taken = new Set<string>();
    const next: Record<string, Cell> = {};
    if (pinned) {
      const cell = trashCell(g);
      taken.add(key(cell));
      show(pinned, cell, g);
    }
    for (const icon of icons) {
      const wanted = cells[idOf(icon)] ?? saved[idOf(icon)];
      if (wanted && wanted.col < g.cols && wanted.row < g.rows && !taken.has(key(wanted))) {
        next[idOf(icon)] = wanted;
        taken.add(key(wanted));
      }
    }
    // Puis la disposition par défaut, pour les icônes sans case enregistrée.
    const fits = (cell: Cell): boolean =>
      cell.col < g.cols && cell.row < g.rows && !taken.has(key(cell));
    for (const icon of icons) {
      const id = idOf(icon);
      const wanted = DEFAULT_CELLS[id];
      if (next[id] || !wanted) continue;
      // Écran étroit : même ligne, dans la dernière colonne disponible.
      const preset = { col: Math.min(wanted.col, g.cols - 1), row: wanted.row };
      if (fits(preset)) {
        next[id] = preset;
        taken.add(key(preset));
      }
    }
    const projectCell = (): Cell | undefined => {
      for (const start of PROJECT_COLUMNS) {
        for (let row = start.row; row < g.rows; row += 1) {
          const cell = { col: start.col, row };
          if (fits(cell)) return cell;
        }
      }
      return undefined;
    };
    for (const icon of icons) {
      const id = idOf(icon);
      if (next[id] || !id.startsWith('project-')) continue;
      const cell = projectCell();
      if (cell) {
        next[id] = cell;
        taken.add(key(cell));
      }
    }
    for (const icon of icons) {
      if (next[idOf(icon)]) continue;
      const cell = firstFree(taken, g);
      next[idOf(icon)] = cell;
      taken.add(key(cell));
    }
    cells = next;
    for (const icon of icons) {
      const cell = cells[idOf(icon)];
      if (cell) show(icon, cell, g);
    }
  };

  /** Case la plus proche d'un point de la surface. */
  const nearest = (x: number, y: number, g: ReturnType<typeof grid>): Cell => ({
    col: Math.min(g.cols - 1, Math.max(0, Math.floor((g.box.width - x) / g.w))),
    row: Math.min(g.rows - 1, Math.max(0, Math.floor(y / g.h))),
  });

  for (const icon of all) {
    if (icon === pinned) continue;
    icon.addEventListener('pointerdown', (event) => {
      if (!DESKTOP.matches || event.button !== 0) return;
      const g = grid();
      const size = icon.getBoundingClientRect();
      const startX = event.clientX;
      const startY = event.clientY;
      const originX = size.left - g.box.left;
      const originY = size.top - g.box.top;
      let dragging = false;
      let target: Cell | undefined;
      let overTrash = false;

      const move = (moveEvent: PointerEvent): void => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        icon.dataset.dragging = '';
        const x = Math.min(Math.max(originX + dx, 0), g.box.width - size.width);
        const y = Math.min(Math.max(originY + dy, 0), g.box.height - size.height);
        icon.style.setProperty('--icon-x', `${x}px`);
        icon.style.setProperty('--icon-y', `${y}px`);
        // Case visée : celle sous le centre de l'icône, marquée sur la surface.
        target = nearest(x + size.width / 2, y + size.height / 2, g);
        // Sur la corbeille : elle se marque, pas de case visée.
        overTrash = pinned !== undefined && key(target) === key(trashCell(g));
        if (pinned) {
          if (overTrash) pinned.dataset.dropTarget = '';
          else delete pinned.dataset.dropTarget;
        }
        if (overTrash) {
          delete surface.dataset.slot;
          return;
        }
        const slot = origin(target, g);
        surface.style.setProperty('--slot-x', `${slot.x}px`);
        surface.style.setProperty('--slot-y', `${slot.y}px`);
        surface.dataset.slot = '';
      };

      const end = (): void => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (!dragging) return;
        delete icon.dataset.dragging;
        delete surface.dataset.slot;
        if (pinned) delete pinned.dataset.dropTarget;
        const from = cells[idOf(icon)];
        if (overTrash) {
          // Jetée : elle quitte le bureau ; sa case se libère.
          delete cells[idOf(icon)];
          trashIcon(idOf(icon));
          playSound('trash');
          announce(surface.dataset.msgDropped, icon);
        } else if (target && from) {
          const spot = key(target);
          // Case prise : l'autre icône prend la place laissée libre.
          const other = icons.find((item) => {
            const cell = cells[idOf(item)];
            return item !== icon && cell !== undefined && key(cell) === spot;
          });
          if (other) cells[idOf(other)] = from;
          cells[idOf(icon)] = target;
        }
        layout();
        persist(cells);
        // Le clic qui suit un glisser (même tâche) ne doit pas ouvrir l'icône ; s'il ne vient pas,
        // le bloqueur est retiré aussitôt pour ne pas avaler le clic suivant.
        const block = (click: MouseEvent): void => click.preventDefault();
        icon.addEventListener('click', block, { capture: true });
        window.setTimeout(() => icon.removeEventListener('click', block, { capture: true }), 0);
      };

      // Suivi sur toute la fenêtre : le pointeur quitte l'icône dès le premier mouvement. Pas de
      // capture du pointeur : elle détournerait le clic du lien quand on ne fait que cliquer.
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
  }

  let frame = 0;
  window.addEventListener('resize', () => {
    if (frame === 0) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        layout();
      });
    }
  });
  DESKTOP.addEventListener('change', layout);
  // Corbeille changée (jetée, remise, vidée, ici ou dans un autre onglet) : on range à nouveau.
  document.addEventListener('site:trash', () => {
    const before = new Set(icons.map(idOf));
    layout();
    persist(cells);
    // Une icône revient (remise depuis la corbeille) : on l'annonce.
    const back = icons.find((icon) => !before.has(idOf(icon)));
    if (back) announce(surface.dataset.msgRestored, back);
  });
  window.addEventListener('storage', (event) => {
    if (event.key === 'lg:trash') {
      syncTrashState();
      layout();
    }
  });
  syncTrashState();
  layout();
}
