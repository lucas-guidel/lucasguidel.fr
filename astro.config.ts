import { createHash } from 'node:crypto';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { DEFAULT_LOCALE, LOCALES } from './src/i18n/locales';
import { LAYER_ORDER } from './src/styles/layer-order';

/** Pages internes, jamais listées dans le sitemap (elles sont aussi en noindex). */
const PRIVATE_PATHS = ['/styleguide/', '/404/', '/reglages/', '/en/settings/'];

export default defineConfig({
  site: 'https://portfolio.lucasguidel.fr',
  trailingSlash: 'always',

  i18n: {
    locales: [...LOCALES],
    defaultLocale: DEFAULT_LOCALE,
    routing: {
      prefixDefaultLocale: false,
    },
  },

  // Sans l'option i18n de l'intégration : elle suppose les mêmes chemins dans chaque langue
  // (/projets/ et /en/projects/ ne seraient pas reliés). Les hreflang sont déjà dans chaque page.
  integrations: [
    sitemap({
      filter: (page) => !PRIVATE_PATHS.some((path) => new URL(page).pathname === path),
    }),
  ],

  // Feuilles de style toujours en fichiers : une fenêtre ouverte par le gestionnaire importe les
  // styles d'une autre page ; un `<style>` en ligne serait refusé par la CSP de la page courante
  // (son empreinte n'y figure pas), un fichier du site est autorisé par `'self'`.
  build: {
    inlineStylesheets: 'never',
  },

  // Politique de sécurité du contenu (CSP). GitHub Pages ne permet pas d'envoyer d'en-têtes :
  // Astro l'écrit en `<meta>` dans chaque page, avec l'empreinte de chaque script et style en
  // ligne. Seules sources extérieures : l'API Web3Forms (formulaire de contact).
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://api.web3forms.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        'upgrade-insecure-requests',
      ],
      scriptDirective: {
        resources: ["'self'"],
      },
      styleDirective: {
        // Attributs `style` posés dans le HTML (variables CSS de la frise du parcours…).
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
        // L'ordre des couches, écrit avant la balise CSP : Astro ne le compte pas lui-même.
        hashes: [`sha256-${createHash('sha256').update(LAYER_ORDER).digest('base64')}`],
      },
    },
  },

  // Images responsives partout, y compris celles du corps Markdown (srcset + sizes générés).
  image: {
    layout: 'constrained',
    responsiveStyles: true,
  },

  // Geist et Geist Mono (OFL-1.1), fichiers variables fournis par Fontsource via npm.
  // Sous-ensemble latin : couvre le français (é, œ, guillemets, espaces fines).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-geist',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist Mono',
      cssVariable: '--font-geist-mono',
      fallbacks: ['Courier New', 'monospace'],
      options: {
        variants: [
          {
            src: [
              './node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
            ],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      // Titres (identité Lucas Guidel) : Fraunces, OFL-1.1, axes graisse et taille optique
      // (le dessin s'affine dans les grands titres).
      provider: fontProviders.local(),
      name: 'Fraunces',
      cssVariable: '--font-fraunces',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          {
            src: [
              './node_modules/@fontsource-variable/fraunces/files/fraunces-latin-opsz-normal.woff2',
            ],
            weight: '100 900',
            style: 'normal',
          },
        ],
      },
    },
    {
      // Intertitres et étiquettes (h2, h3, légendes) : Bricolage Grotesque, OFL-1.1, axe graisse.
      provider: fontProviders.local(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-bricolage',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: [
              './node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2',
            ],
            weight: '200 800',
            style: 'normal',
          },
        ],
      },
    },
    {
      // Chiffres de l'horloge du bureau : arrondis, comme les horloges d'Apple.
      provider: fontProviders.local(),
      name: 'Nunito',
      cssVariable: '--font-nunito',
      fallbacks: ['Arial Rounded MT Bold', 'Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: [
              './node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2',
            ],
            weight: '200 1000',
            style: 'normal',
          },
        ],
      },
    },
  ],
});
