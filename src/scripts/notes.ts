import { onScopeLoad } from '@/scripts/desktop/scope';

/**
 * Appli Notes : une note à la fois, choisie dans la liste. Au départ, la note de l'adresse (page
 * d'une note légale, `data-notes-initial`) ou la première de la liste. Sans JS, toutes les notes
 * restent à la suite et la liste y mène par des ancres.
 */
onScopeLoad(({ root }) => {
  const notes = root.querySelector<HTMLElement>('[data-notes]');
  if (!notes) return;
  const links = [...notes.querySelectorAll<HTMLAnchorElement>('[data-note-link]')];
  const articles = [...notes.querySelectorAll<HTMLElement>('[data-note]')];
  if (links.length === 0) return;
  const controller = new AbortController();

  const open = (slug: string, focus: boolean): void => {
    for (const article of articles) article.hidden = article.dataset.note !== slug;
    for (const link of links) {
      if (link.dataset.noteLink === slug) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (focus) {
      articles
        .find((article) => article.dataset.note === slug)
        ?.querySelector<HTMLElement>('h2')
        ?.focus({ preventScroll: true });
    }
  };

  for (const link of links) {
    link.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        open(link.dataset.noteLink ?? '', true);
      },
      { signal: controller.signal },
    );
  }
  const initial = notes.dataset.notesInitial ?? links[0]?.dataset.noteLink ?? '';
  open(initial, false);
  // Fenêtre ramenée par un lien vers sa propre adresse (menu LG alors qu'une autre note est
  // ouverte) : on revient à la note de l'adresse.
  root.addEventListener('site:window-reveal', () => open(initial, false), {
    signal: controller.signal,
  });

  return () => controller.abort();
});
