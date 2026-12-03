import { onScopeLoad } from '@/scripts/desktop/scope';

/** Durée d'affichage du retour « Adresse copiée » avant de revenir au libellé d'origine. */
const FEEDBACK_MS = 2500;

async function copy(button: HTMLButtonElement, signal: AbortSignal): Promise<void> {
  const label = button.querySelector('[data-copy-label]');
  const status = button.parentElement?.querySelector('[data-copy-status]');
  if (!label) return;

  const original = label.textContent;
  let message: string | undefined;
  try {
    await navigator.clipboard.writeText(button.dataset.copyValue ?? '');
    button.dataset.state = 'done';
    message = button.dataset.copyDone;
  } catch {
    // Presse-papiers refusé : on sélectionne l'adresse pour qu'elle reste copiable à la main.
    const link = button.parentElement?.querySelector('a');
    if (link) window.getSelection()?.selectAllChildren(link);
    button.dataset.state = 'failed';
    message = button.dataset.copyFailed;
  }

  label.textContent = message ?? original;
  if (status) status.textContent = message ?? '';

  const reset = setTimeout(() => {
    label.textContent = original;
    if (status) status.textContent = '';
    delete button.dataset.state;
  }, FEEDBACK_MS);
  signal.addEventListener('abort', () => clearTimeout(reset));
}

onScopeLoad(({ root }) => {
  const controller = new AbortController();
  root.querySelectorAll<HTMLButtonElement>('[data-copy-value]').forEach((button) => {
    button.addEventListener('click', () => copy(button, controller.signal), {
      signal: controller.signal,
    });
  });
  return () => controller.abort();
});
