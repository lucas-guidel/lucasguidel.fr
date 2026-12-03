/**
 * Petits dialogues du bureau : menu LG, « À propos de Lucas ». Les entrées du menu qui ont
 * besoin du JS sont révélées ici ; un clic sur une entrée referme le menu.
 */
import { openAddress } from './window-manager';

export function isMac(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}

/** Raccourci affiché à côté de « Rechercher… » : Cmd sur Mac, Ctrl ailleurs. */
export function shortcutLabel(): string {
  return isMac() ? '⌘K' : 'Ctrl K';
}

function initSiteMenu(): void {
  const menu = document.querySelector<HTMLElement>('[data-site-menu]');
  if (!menu) return;
  for (const item of menu.querySelectorAll<HTMLElement>('[data-js-only]')) item.hidden = false;
  for (const kbd of menu.querySelectorAll<HTMLElement>('[data-shortcut]')) {
    kbd.textContent = shortcutLabel();
  }
  menu.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('a, button')) menu.hidePopover();
  });
}

function initAboutLucas(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-about]');
  if (!dialog) return;
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-about-open]')) {
      dialog.showModal();
    }
  });
  // « Plus d'infos… » et pages légales : la page dans sa fenêtre, le dialogue se ferme.
  for (const link of dialog.querySelectorAll<HTMLAnchorElement>('[data-about-more]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.close();
      openAddress(link.href);
    });
  }
  // Clic à côté de la fenêtre (sur le fond du dialogue modal) : fermer.
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    const inside =
      event.clientX >= box.left &&
      event.clientX <= box.right &&
      event.clientY >= box.top &&
      event.clientY <= box.bottom;
    if (!inside) dialog.close();
  });
}

export function openAboutLucas(): void {
  document.querySelector<HTMLDialogElement>('[data-about]')?.showModal();
}

export function initOverlays(): void {
  initSiteMenu();
  initAboutLucas();
}
