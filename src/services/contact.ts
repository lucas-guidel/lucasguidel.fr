/** Envoi du formulaire de contact via Web3Forms (le site est statique, pas de serveur à nous). */

const ENDPOINT = 'https://api.web3forms.com/submit';
/** Au-delà, l'envoi est considéré comme échoué plutôt que de laisser la personne attendre. */
const TIMEOUT_MS = 15_000;
/** Envoi simulé en dev sans clé : assez long pour voir l'état « envoi en cours ». */
const SIMULATED_DELAY_MS = 900;

const ACCESS_KEY = import.meta.env.PUBLIC_WEB3FORMS_KEY;

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
}

export type SendResult = 'sent' | 'failed';

/** Le formulaire s'affiche si la clé est configurée, ou en dev (envoi simulé pour tester l'interface). */
export const CONTACT_FORM_AVAILABLE = Boolean(ACCESS_KEY) || import.meta.env.DEV;

async function simulate(): Promise<SendResult> {
  await new Promise((resolve) => setTimeout(resolve, SIMULATED_DELAY_MS));
  // `?send=fail` dans l'URL simule un échec pour tester le message d'erreur.
  return new URLSearchParams(window.location.search).get('send') === 'fail' ? 'failed' : 'sent';
}

export async function sendContactMessage(
  message: ContactMessage,
  subject: string,
): Promise<SendResult> {
  if (!ACCESS_KEY) return import.meta.env.DEV ? simulate() : 'failed';

  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      // `email` sert d'adresse de réponse : un clic sur « Répondre » écrit à la personne.
      body: JSON.stringify({ access_key: ACCESS_KEY, subject, ...message }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}
