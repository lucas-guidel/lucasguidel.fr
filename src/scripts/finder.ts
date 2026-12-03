import { onScopeLoad } from '@/scripts/desktop/scope';

/**
 * Filtres de l'appli Projets : « tous », « à la une », une catégorie ou une année. Les filtres sont masqués
 * sans JS (tous les projets restent visibles) ; le compteur de la barre d'outils suit le filtre.
 */
function matches(item: HTMLElement, filter: string): boolean {
  if (filter === 'featured') return item.dataset.featured !== undefined;
  if (filter.startsWith('year:')) return item.dataset.year === filter.slice('year:'.length);
  if (filter.startsWith('category:')) {
    return item.dataset.category === filter.slice('category:'.length);
  }
  return true;
}

onScopeLoad(({ root }) => {
  const finder = root.querySelector<HTMLElement>('[data-finder]');
  const filters = finder?.querySelector<HTMLElement>('[data-finder-filters]');
  if (!finder || !filters) return;

  const buttons = [...filters.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const items = [...finder.querySelectorAll<HTMLElement>('[data-project]')];
  const count = root.querySelector<HTMLElement>('[data-finder-count]');
  const empty = finder.querySelector<HTMLElement>('[data-finder-empty]');
  const controller = new AbortController();

  const apply = (filter: string): void => {
    let visible = 0;
    for (const item of items) {
      item.hidden = !matches(item, filter);
      if (!item.hidden) visible += 1;
    }
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    }
    if (empty) empty.hidden = visible > 0;
    if (count) {
      const template = visible === 1 ? count.dataset.countOne : count.dataset.countOther;
      count.textContent = (template ?? '{n}').replace('{n}', String(visible));
    }
  };

  for (const button of buttons) {
    button.addEventListener('click', () => apply(button.dataset.filter ?? 'all'), {
      signal: controller.signal,
    });
  }
  filters.hidden = false;

  return () => controller.abort();
});
