import { onScopeLoad } from '@/scripts/desktop/scope';
import {
  emptyTrash,
  getTrash,
  restoreIcon,
  trashCount,
  type TrashState,
} from '@/scripts/desktop/trash-store';
import { playSound } from '@/scripts/sound/sounds';

/**
 * Appli Corbeille (`TrashView.astro`) : un aperçu à la fois (le fichier choisi dans la grille),
 * les icônes du bureau jetées (copiées depuis le bureau, avec « Remettre »), le compte, et
 * « Vider la corbeille ». Suit les changements faits sur le bureau (`site:trash`).
 */
onScopeLoad(({ root }) => {
  const trash = root.querySelector<HTMLElement>('[data-trash]');
  if (!trash) return;
  const controller = new AbortController();
  const { signal } = controller;

  const links = [...trash.querySelectorAll<HTMLAnchorElement>('[data-trash-link]')];
  const previews = [...trash.querySelectorAll<HTMLElement>('[data-trash-preview]')];
  const previewPane = trash.querySelector<HTMLElement>('[data-trash-previews]');
  const files = trash.querySelector<HTMLElement>('[data-trash-files]');
  const desktop = trash.querySelector<HTMLElement>('[data-trash-desktop]');
  const desktopList = trash.querySelector<HTMLElement>('[data-trash-desktop-list]');
  const count = trash.querySelector<HTMLElement>('[data-trash-count]');
  const hint = trash.querySelector<HTMLElement>('[data-trash-hint]');
  const emptyButton = root.querySelector<HTMLButtonElement>('[data-trash-empty]');

  /** Aperçu du fichier choisi. */
  const select = (slug: string, focus: boolean): void => {
    for (const preview of previews) preview.hidden = preview.dataset.trashPreview !== slug;
    for (const link of links) {
      if (link.dataset.trashLink === slug) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (focus) {
      previews
        .find((preview) => preview.dataset.trashPreview === slug)
        ?.querySelector<HTMLElement>('h2')
        ?.focus({ preventScroll: true });
    }
  };

  for (const link of links) {
    link.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        select(link.dataset.trashLink ?? '', true);
      },
      { signal },
    );
  }

  /** Copie de l'icône du bureau (dessin et nom), avec le bouton « Remettre ». */
  const desktopItem = (id: string): HTMLLIElement | null => {
    const source = document.querySelector<HTMLElement>(
      `[data-desktop-icon="${CSS.escape(id)}"] .desktop-file`,
    );
    if (!source) return null;
    const art = source.querySelector(':scope > span:not(.desktop-file__name)');
    const name = source.querySelector('.desktop-file__name')?.firstChild?.textContent?.trim() ?? id;
    const item = document.createElement('li');
    item.className = 'trash-item';
    if (art) item.append(art.cloneNode(true));
    const label = document.createElement('span');
    label.className = 'desktop-file__name';
    label.textContent = name;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'trash-item__restore';
    button.textContent = trash.dataset.restore ?? '';
    button.setAttribute('aria-label', (trash.dataset.restoreLabel ?? '').replace('{name}', name));
    button.addEventListener('click', () => restoreIcon(id), { signal });
    // Les classes de style du bureau sont limitées au composant : on reprend son attribut.
    for (const attribute of source.attributes) {
      if (attribute.name.startsWith('data-astro-cid')) label.setAttribute(attribute.name, '');
    }
    item.append(label, button);
    return item;
  };

  const render = (state: TrashState): void => {
    const items = state.items.flatMap((id) => desktopItem(id) ?? []);
    desktopList?.replaceChildren(...items);
    if (desktop) desktop.hidden = items.length === 0;
    if (files) files.hidden = state.emptied;
    if (previewPane) previewPane.hidden = state.emptied;
    const total = trashCount(state);
    if (hint) hint.hidden = !window.matchMedia('(min-width: 64rem)').matches;
    if (emptyButton) emptyButton.disabled = total === 0;
    if (count) {
      const template =
        total === 0
          ? trash.dataset.countNone
          : total === 1
            ? trash.dataset.countOne
            : trash.dataset.countOther;
      count.textContent = (template ?? '').replace('{n}', String(total));
    }
  };

  emptyButton?.addEventListener(
    'click',
    () => {
      emptyTrash();
      playSound('empty');
    },
    { signal },
  );

  document.addEventListener('site:trash', (event) => render(event.detail), { signal });
  render(getTrash());
  select(links[0]?.dataset.trashLink ?? '', false);

  return () => controller.abort();
});
