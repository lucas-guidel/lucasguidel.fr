import { duration } from '@/scripts/desktop/motion';
import { onScopeLoad } from '@/scripts/desktop/scope';
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';

/**
 * Appli Messages : questions et réponses sont dans le HTML (lisibles sans JS). Ici, on ne garde
 * que le premier message ; chaque suggestion choisie ajoute la question, « Lucas écrit… »
 * (`--dur-typing`, aucun délai en reduced motion), puis la réponse. Le journal (`role="log"`)
 * annonce les nouveaux messages aux lecteurs d'écran.
 */
const reducedMotion = REDUCED_MOTION;

onScopeLoad(({ root }) => {
  const chat = root.querySelector<HTMLElement>('[data-chat]');
  const log = chat?.querySelector<HTMLElement>('[data-chat-log]');
  const suggestions = chat?.querySelector<HTMLElement>('[data-chat-suggestions]');
  const typing = chat?.querySelector<HTMLElement>('[data-chat-typing]');
  if (!chat || !log || !suggestions || !typing) return;
  const controller = new AbortController();
  const timers = new Set<number>();
  let busy = false;

  const scrollToEnd = (): void => {
    const body = chat.closest<HTMLElement>('[data-window-body]');
    body?.scrollTo({ top: body.scrollHeight, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  };

  const reveal = (item: HTMLElement | null): void => {
    if (!item) return;
    log.append(item);
    item.dataset.arrived = '';
    item.hidden = false;
    scrollToEnd();
  };

  for (const item of log.querySelectorAll<HTMLElement>(
    '[data-chat-question], [data-chat-answer]',
  )) {
    item.hidden = true;
  }
  suggestions.hidden = false;

  suggestions.addEventListener(
    'click',
    (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      if (!(button instanceof HTMLButtonElement) || busy) return;
      const index = button.dataset.chatAsk ?? '';
      busy = true;
      // Le focus passe à la suggestion suivante (ou au lien « Écrivez-moi » s'il n'y en a plus).
      const remaining = [...suggestions.querySelectorAll<HTMLButtonElement>('button')].filter(
        (other) => other !== button,
      );
      button.remove();
      (remaining[0] ?? chat.querySelector<HTMLElement>('[data-chat-more] a'))?.focus({
        preventScroll: true,
      });
      if (remaining.length === 0) suggestions.hidden = true;

      reveal(log.querySelector<HTMLElement>(`[data-chat-question="${index}"]`));
      const delay = reducedMotion.matches ? 0 : duration('--dur-typing');
      typing.hidden = delay === 0;
      log.after(typing);
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        typing.hidden = true;
        reveal(log.querySelector<HTMLElement>(`[data-chat-answer="${index}"]`));
        busy = false;
      }, delay);
      timers.add(timer);
    },
    { signal: controller.signal },
  );

  return () => {
    controller.abort();
    for (const timer of timers) window.clearTimeout(timer);
  };
});
