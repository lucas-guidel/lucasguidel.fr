/**
 * Dock réordonnable, comme sur macOS (ordinateur seulement) : on glisse une icône le long du
 * dock, les autres s'écartent pour lui faire place, et elle prend sa nouvelle place au lâcher.
 * Les applis du site et les profils externes restent chacun dans leur groupe
 * (`data-dock-group`). L'ordre est gardé dans le navigateur (`localStorage`) et rejoué au
 * chargement ; l'ordre du DOM change aussi, donc celui du clavier suit.
 *
 * Un clic sans mouvement ouvre l'appli ; au-delà de `DRAG_THRESHOLD_PX`, c'est un déplacement et
 * le clic est annulé.
 */
const STORAGE_KEY = 'lg:dock-order';
const DRAG_THRESHOLD_PX = 6;
const DESKTOP = window.matchMedia('(min-width: 64rem)');

type Order = Record<string, string[]>;

function load(): Order {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    const order: Order = {};
    for (const [group, ids] of Object.entries(saved)) {
      if (Array.isArray(ids))
        order[group] = ids.filter((id): id is string => typeof id === 'string');
    }
    return order;
  } catch {
    return {};
  }
}

function persist(order: Order): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Stockage indisponible : l'ordre d'origine reviendra au prochain chargement.
  }
}

const groupOf = (item: HTMLElement): string => item.dataset.dockGroup ?? '';
const idOf = (item: HTMLElement): string => item.dataset.dockItem ?? '';

export function initDockOrder(): void {
  const list = document.querySelector<HTMLElement>('.dock__list');
  if (!list) return;
  const order = load();

  const itemsOf = (group: string): HTMLElement[] => [
    ...list.querySelectorAll<HTMLElement>(`[data-dock-group="${group}"]`),
  ];

  /** Place `item` à la position `index` de son groupe, sans sortir du groupe. */
  const moveTo = (item: HTMLElement, index: number): void => {
    const others = itemsOf(groupOf(item)).filter((other) => other !== item);
    const anchor = others[index] ?? others.at(-1)?.nextElementSibling ?? null;
    list.insertBefore(item, anchor);
  };

  // Ordre enregistré : appliqué au chargement, les icônes inconnues gardent leur place à la fin.
  for (const [group, ids] of Object.entries(order)) {
    const items = itemsOf(group);
    const ranked = [...items].sort((a, b) => {
      const ia = ids.indexOf(idOf(a));
      const ib = ids.indexOf(idOf(b));
      return (ia === -1 ? Infinity : ia) - (ib === -1 ? Infinity : ib);
    });
    ranked.forEach((item, index) => moveTo(item, index));
  }

  for (const item of list.querySelectorAll<HTMLElement>('[data-dock-item]')) {
    item.addEventListener('pointerdown', (event) => {
      if (!DESKTOP.matches || event.button !== 0) return;
      const items = itemsOf(groupOf(item));
      const from = items.indexOf(item);
      const rects = items.map((other) => other.getBoundingClientRect());
      const first = rects[0];
      const second = rects[1];
      const last = rects.at(-1);
      if (!first || !last || items.length < 2) return;
      // Pas d'une icône à la suivante (icône + espace).
      const step = second ? second.left - first.left : first.width;
      const startX = event.clientX;
      let dragging = false;
      let to = from;

      const move = (moveEvent: PointerEvent): void => {
        const raw = moveEvent.clientX - startX;
        if (!dragging && Math.abs(raw) < DRAG_THRESHOLD_PX) return;
        dragging = true;
        item.dataset.dragging = '';
        // Bornes : la première et la dernière place du groupe.
        const dx = Math.min(Math.max(raw, -from * step), (items.length - 1 - from) * step);
        item.style.setProperty('--dock-shift', `${dx}px`);
        to = Math.min(Math.max(from + Math.round(dx / step), 0), items.length - 1);
        items.forEach((other, index) => {
          if (other === item) return;
          let shift = 0;
          if (from < to && index > from && index <= to) shift = -step;
          if (to < from && index >= to && index < from) shift = step;
          other.style.setProperty('--dock-shift', `${shift}px`);
        });
      };

      const end = (): void => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
        if (!dragging) return;
        const offset = parseFloat(item.style.getPropertyValue('--dock-shift')) || 0;
        // Les autres sont déjà à leur nouvelle place : on change l'ordre du DOM et on retire
        // leur décalage sans animation. L'icône glissée, elle, rejoint sa place en douceur.
        for (const other of items) other.style.transition = 'none';
        moveTo(item, to);
        for (const other of items) other.style.removeProperty('--dock-shift');
        item.style.setProperty('--dock-shift', `${offset - (to - from) * step}px`);
        void list.offsetWidth;
        for (const other of items) other.style.removeProperty('transition');
        delete item.dataset.dragging;
        item.style.removeProperty('--dock-shift');

        order[groupOf(item)] = itemsOf(groupOf(item)).map(idOf);
        persist(order);

        // Le clic qui suit un glisser (même tâche) ne doit pas ouvrir l'appli ; s'il ne vient
        // pas, le bloqueur est retiré aussitôt pour ne pas avaler le clic suivant.
        const block = (click: MouseEvent): void => click.preventDefault();
        item.addEventListener('click', block, { capture: true });
        window.setTimeout(() => item.removeEventListener('click', block, { capture: true }), 0);
      };

      // Suivi sur toute la fenêtre, sans capture du pointeur (elle détournerait le clic du lien).
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    });
  }
}
