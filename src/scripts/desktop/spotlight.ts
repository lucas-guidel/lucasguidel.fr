/**
 * Spotlight : Cmd/Ctrl + K (ou la loupe) ouvre le dialogue ; la saisie filtre les résultats rendus
 * par `Spotlight.astro`. Combobox ARIA : le focus reste dans le champ, le résultat actif est
 * annoncé par `aria-activedescendant` ; flèches pour choisir, Entrée pour ouvrir, Échap pour
 * fermer (natif du `<dialog>`).
 *
 * Classement : titre qui commence par la saisie > un mot du titre qui commence par elle > saisie
 * trouvée ailleurs (résumé, outils, année). Chaque mot de la saisie doit être trouvé.
 */
import { lockScreen } from './lock-screen';
import { isMac, openAboutLucas } from './overlays';
import { resolvedTheme, setPreference } from './preferences';
import { openAddress } from './window-manager';

/** Résultats affichés au plus. */
const MAX_RESULTS = 8;

function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

function score(option: HTMLElement, words: readonly string[]): number {
  const title = option.dataset.title ?? '';
  const text = option.dataset.search ?? '';
  if (!words.every((word) => text.includes(word))) return 0;
  const [first = ''] = words;
  if (title.startsWith(first)) return 3;
  if (title.split(/\s+/).some((part) => part.startsWith(first))) return 2;
  return 1;
}

export function initSpotlight(): void {
  const dialog = document.querySelector<HTMLDialogElement>('[data-spotlight]');
  const input = dialog?.querySelector<HTMLInputElement>('[data-spotlight-input]');
  const list = dialog?.querySelector<HTMLElement>('[data-spotlight-results]');
  if (!dialog || !input || !list) return;
  const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
  const empty = dialog.querySelector<HTMLElement>('[data-spotlight-empty]');
  const count = dialog.querySelector<HTMLElement>('[data-spotlight-count]');
  let visible: HTMLElement[] = [];
  let active = -1;

  const setActive = (index: number): void => {
    active = visible.length === 0 ? -1 : (index + visible.length) % visible.length;
    visible.forEach((option, i) => option.setAttribute('aria-selected', String(i === active)));
    const current = visible[active];
    if (current) {
      input.setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView({ block: 'nearest' });
    } else {
      input.removeAttribute('aria-activedescendant');
    }
  };

  const update = (): void => {
    const query = normalize(input.value);
    const words = query.split(/\s+/).filter(Boolean);
    const theme = resolvedTheme();
    const available = options.filter(
      (option) => option.dataset.when === undefined || option.dataset.when === theme,
    );
    // Sans saisie : les applis, pour y aller vite.
    visible =
      words.length === 0
        ? available.filter((option) => option.dataset.group === 'apps')
        : available
            .map((option, order) => ({ option, order, rank: score(option, words) }))
            .filter(({ rank }) => rank > 0)
            .sort((a, b) => b.rank - a.rank || a.order - b.order)
            .slice(0, MAX_RESULTS)
            .map(({ option }) => option);

    for (const option of options) option.hidden = true;
    // L'ordre du DOM suit le classement : lecteurs d'écran et flèches vont dans le même sens.
    for (const option of visible) {
      option.hidden = false;
      list.append(option);
    }
    list.hidden = visible.length === 0;
    input.setAttribute('aria-expanded', String(visible.length > 0));
    if (empty) {
      empty.hidden = !(words.length > 0 && visible.length === 0);
      empty.textContent = (empty.dataset.template ?? '').replace('{q}', input.value.trim());
    }
    if (count) {
      const template = visible.length === 1 ? count.dataset.countOne : count.dataset.countOther;
      count.textContent =
        words.length > 0 ? (template ?? '{n}').replace('{n}', String(visible.length)) : '';
    }
    setActive(0);
  };

  const copy = async (option: HTMLElement): Promise<void> => {
    const subtitle = option.querySelector<HTMLElement>('.spotlight__subtitle');
    try {
      await navigator.clipboard.writeText(option.dataset.value ?? '');
      if (subtitle) subtitle.textContent = option.dataset.done ?? '';
      if (count) count.textContent = option.dataset.done ?? '';
    } catch {
      // Presse-papiers refusé : l'adresse reste affichée, copiable à la main.
    }
  };

  const activate = (option: HTMLElement | undefined): void => {
    if (!option) return;
    const { href, action } = option.dataset;
    if (action === 'copy-email') {
      void copy(option);
      return;
    }
    dialog.close();
    if (action === 'about') openAboutLucas();
    else if (action === 'lock') lockScreen();
    else if (action === 'theme-light') setPreference('theme', 'light');
    else if (action === 'theme-dark') setPreference('theme', 'dark');
    else if (href && option.dataset.external !== undefined) {
      window.open(href, '_blank', 'noopener,noreferrer');
    } else if (href && option.dataset.download !== undefined) {
      const link = document.createElement('a');
      link.href = href;
      link.download = '';
      link.click();
    } else if (href) {
      openAddress(href);
    }
  };

  const open = (): void => {
    if (dialog.open || document.documentElement.dataset.lock !== undefined) return;
    input.value = '';
    // Le sous-titre « Adresse copiée » revient à l'adresse.
    for (const option of options) {
      const subtitle = option.querySelector<HTMLElement>('.spotlight__subtitle');
      if (option.dataset.value && subtitle) subtitle.textContent = option.dataset.value;
    }
    update();
    dialog.showModal();
    input.focus();
  };

  input.addEventListener('input', update);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive(active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(active - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      activate(visible[active]);
    }
  });
  list.addEventListener('pointermove', (event) => {
    const option = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    if (option instanceof HTMLElement && option !== visible[active]) {
      setActive(visible.indexOf(option));
    }
  });
  list.addEventListener('click', (event) => {
    const option = event.target instanceof Element ? event.target.closest('[role="option"]') : null;
    if (option instanceof HTMLElement) {
      activate(option);
      input.focus();
    }
  });
  // Clic hors du panneau : fermer.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.addEventListener('keydown', (event) => {
    const mod = isMac() ? event.metaKey : event.ctrlKey;
    if (mod && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else open();
    }
  });
  document.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('[data-spotlight-open]')) open();
  });
  for (const button of document.querySelectorAll<HTMLElement>('[data-spotlight-open]')) {
    if (!button.closest('[data-js-only]')) button.hidden = false;
  }
}
