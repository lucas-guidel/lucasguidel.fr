/**
 * État de la Corbeille, partagé par le bureau (`desktop-icons.ts`, on y glisse des icônes) et
 * l'appli Corbeille (`scripts/trash.ts`) :
 * - `items` : icônes du bureau jetées, que l'on peut remettre ;
 * - `deleted` : icônes supprimées en vidant la corbeille (Réglages > Rétablir les remet) ;
 * - fichiers « clins d'œil » vidés : seulement pour la visite (`sessionStorage`), ils reviennent
 *   à la suivante.
 * Chaque changement prévient la page (`site:trash`) et met à jour `data-trash-state` sur `<html>`
 * (`full` / `empty`, pour l'icône pleine ou vide).
 */
const STORAGE_KEY = 'lg:trash';
const EMPTIED_KEY = 'lg:trash-emptied';

export interface TrashState {
  items: string[];
  deleted: string[];
  /** Fichiers « clins d'œil » vidés pendant cette visite. */
  emptied: boolean;
}

declare global {
  interface DocumentEventMap {
    'site:trash': CustomEvent<TrashState>;
  }
}

function strings(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

export function getTrash(): TrashState {
  let items: string[] = [];
  let deleted: string[] = [];
  let emptied = false;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    if (typeof saved === 'object' && saved !== null) {
      items = strings(Reflect.get(saved, 'items'));
      deleted = strings(Reflect.get(saved, 'deleted'));
    }
  } catch {
    // Stockage indisponible : corbeille de départ.
  }
  try {
    emptied = sessionStorage.getItem(EMPTIED_KEY) === '1';
  } catch {
    // Idem.
  }
  return { items, deleted, emptied };
}

/** Nombre de fichiers « clins d'œil », lu sur l'icône de la corbeille (rendu par le serveur). */
function jokeCount(): number {
  return Number(document.querySelector<HTMLElement>('[data-trash-jokes]')?.dataset.trashJokes ?? 0);
}

/** Éléments visibles dans la corbeille. */
export function trashCount(state: TrashState = getTrash()): number {
  return state.items.length + (state.emptied ? 0 : jokeCount());
}

function save(state: TrashState): void {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ items: state.items, deleted: state.deleted }),
    );
    if (state.emptied) sessionStorage.setItem(EMPTIED_KEY, '1');
    else sessionStorage.removeItem(EMPTIED_KEY);
  } catch {
    // Stockage indisponible : le changement vaut pour cette page seulement.
  }
  syncTrashState(state);
  document.dispatchEvent(new CustomEvent('site:trash', { detail: state }));
}

export function syncTrashState(state: TrashState = getTrash()): void {
  document.documentElement.dataset.trashState = trashCount(state) > 0 ? 'full' : 'empty';
}

export function trashIcon(id: string): void {
  const state = getTrash();
  if (state.items.includes(id)) return;
  save({ ...state, items: [...state.items, id] });
}

export function restoreIcon(id: string): void {
  const state = getTrash();
  save({ ...state, items: state.items.filter((item) => item !== id) });
}

/** Vider : les icônes jetées quittent le bureau, les fichiers disparaissent pour la visite. */
export function emptyTrash(): void {
  const state = getTrash();
  save({ items: [], deleted: [...new Set([...state.deleted, ...state.items])], emptied: true });
}

/** Tout remettre (Réglages > Rétablir les réglages par défaut). */
export function resetTrash(): void {
  save({ items: [], deleted: [], emptied: false });
}
