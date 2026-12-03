/**
 * Ordre des couches CSS, écrit en ligne tout en haut du `<head>` (`BaseLayout`) : déclaré avant
 * toute feuille, sinon la première feuille de composant chargée crée `components` en premier et
 * le reset passe devant. `astro` (styles des images d'Astro, `astro.images`) en dernier : nos
 * composants l'emportent.
 *
 * Partagé avec `astro.config.ts`, qui en calcule l'empreinte pour la CSP : la page voisine que le
 * gestionnaire de fenêtres analyse hérite de la CSP, et ce `<style>` y serait sinon refusé.
 */
export const LAYER_ORDER = '@layer astro, reset, tokens, base, components, utilities;';
