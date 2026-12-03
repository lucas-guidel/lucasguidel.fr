/**
 * Scripts en ligne et CSP. Astro ne compte pas lui-même l'empreinte des scripts `is:inline` : un
 * composant qui en a besoin construit son code en texte, le passe ici (l'empreinte est déclarée à
 * Astro, qui l'ajoute à la balise CSP de la page) et le rend avec `<script is:inline set:html>`.
 * Le texte rendu est exactement celui qui a été haché.
 */
import { createHash } from 'node:crypto';
import type { AstroGlobal } from 'astro';

export function trustedInlineScript(astro: AstroGlobal, code: string): string {
  astro.csp?.insertScriptHash(`sha256-${createHash('sha256').update(code).digest('base64')}`);
  return code;
}

/** Valeur insérée dans un script : JSON sans `<`, donc sans `</script>` possible. */
export function scriptValue(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
