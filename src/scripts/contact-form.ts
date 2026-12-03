import { onScopeLoad } from '@/scripts/desktop/scope';
import { playSound } from '@/scripts/sound/sounds';
import { sendContactMessage, type ContactMessage } from '@/services/contact';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_MESSAGE_LENGTH = 20;

type Control = HTMLInputElement | HTMLTextAreaElement;

function messages(form: HTMLFormElement): Record<'required' | 'email' | 'short', string> {
  return {
    required: form.dataset.msgRequired ?? '',
    email: form.dataset.msgEmail ?? '',
    short: form.dataset.msgShort ?? '',
  };
}

/** Message d'erreur d'un champ, ou `null` s'il est valide. */
function checkField(control: Control, text: ReturnType<typeof messages>): string | null {
  const value = control.value.trim();
  if (value === '') return text.required;
  if (control.name === 'email' && !EMAIL_PATTERN.test(value)) return text.email;
  if (control.name === 'message' && value.length < MIN_MESSAGE_LENGTH) return text.short;
  return null;
}

function showFieldError(control: Control, error: string | null): void {
  const output = document.getElementById(`${control.id}-error`);
  if (output) output.textContent = error ?? '';
  if (error) control.setAttribute('aria-invalid', 'true');
  else control.removeAttribute('aria-invalid');
}

/**
 * Le message s'envole, comme dans Mail ; la confirmation attend dessous. Sans animation
 * (reduced motion), l'échange est immédiat.
 */
function revealConfirmation(draft: HTMLElement, confirm: HTMLElement): Promise<void> {
  confirm.hidden = false;
  draft.dataset.leaving = '';
  const hide = (): void => {
    draft.hidden = true;
    confirm.querySelector<HTMLElement>('[data-confirm-title]')?.focus();
  };
  if (getComputedStyle(draft).animationName === 'none') {
    hide();
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    draft.addEventListener(
      'animationend',
      () => {
        hide();
        resolve();
      },
      { once: true },
    );
  });
}

onScopeLoad(({ root }) => {
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]');
  const draft = form?.closest<HTMLElement>('[data-compose]');
  const confirm = root.querySelector<HTMLElement>('[data-contact-confirm]');
  if (!form || !draft || !confirm) return;

  const text = messages(form);
  const controls = [...form.querySelectorAll<Control>('input[required], textarea[required]')];
  const trap = form.querySelector<HTMLInputElement>('input[name="website"]');
  // Le bouton Envoyer est dans la barre d'outils de la fenêtre, relié par l'attribut `form`.
  const submit =
    root.querySelector<HTMLButtonElement>(`button[form="${form.id}"]`) ??
    form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const controller = new AbortController();
  let attempted = false;

  const setBusy = (busy: boolean): void => {
    if (!submit || !status) return;
    submit.disabled = busy;
    status.textContent = busy ? (form.dataset.msgSending ?? '') : '';
    delete status.dataset.tone;
  };

  // Après une première tentative, chaque champ se revalide pendant la saisie.
  form.addEventListener(
    'input',
    (event) => {
      if (!attempted || !(event.target instanceof HTMLElement)) return;
      const control = controls.find((candidate) => candidate === event.target);
      if (control) showFieldError(control, checkField(control, text));
    },
    { signal: controller.signal },
  );

  form.addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();
      attempted = true;

      const errors = controls.map((control) => {
        const error = checkField(control, text);
        showFieldError(control, error);
        return error;
      });
      const firstInvalid = controls[errors.findIndex((error) => error !== null)];
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Robot : le champ piège est rempli. Faux succès, rien n'est envoyé.
      if (trap && trap.value !== '') {
        if (submit) submit.hidden = true;
        await revealConfirmation(draft, confirm);
        return;
      }

      const data = new FormData(form);
      const message: ContactMessage = {
        name: String(data.get('name') ?? '').trim(),
        email: String(data.get('email') ?? '').trim(),
        message: String(data.get('message') ?? '').trim(),
      };

      setBusy(true);
      const result = await sendContactMessage(message, form.dataset.subject ?? '');
      setBusy(false);

      if (result === 'sent') {
        playSound('send');
        form.reset();
        if (submit) submit.hidden = true;
        await revealConfirmation(draft, confirm);
      } else if (status) {
        playSound('error');
        status.textContent = form.dataset.msgFailed ?? '';
        status.dataset.tone = 'error';
      }
    },
    { signal: controller.signal },
  );

  return () => controller.abort();
});
