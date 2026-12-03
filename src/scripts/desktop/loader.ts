/**
 * Chargement d'une fenêtre depuis la page statique de son appli : la page est récupérée, analysée,
 * et ses styles et scripts sont ajoutés au document s'ils n'y sont pas déjà (chaque page Astro
 * embarque les siens). Pages gardées en cache pour la visite ; préchargement au survol.
 */

const cache = new Map<string, Promise<Document>>();
/** Au-delà, la fenêtre s'affiche même si une feuille de style traîne. */
const STYLESHEET_TIMEOUT_MS = 3000;

function key(url: URL): string {
  return url.pathname + url.search;
}

export function loadPage(url: URL): Promise<Document> {
  const id = key(url);
  const cached = cache.get(id);
  if (cached) return cached;

  const request = fetch(id, { headers: { Accept: 'text/html' } })
    .then((response) => {
      if (!response.ok) throw new Error(`${response.status} ${id}`);
      return response.text();
    })
    .then((html) => new DOMParser().parseFromString(html, 'text/html'));
  cache.set(id, request);
  // Échec : on oublie la requête pour pouvoir réessayer.
  request.catch(() => cache.delete(id));
  return request;
}

export function prefetch(url: URL): void {
  loadPage(url).catch(() => undefined);
}

function absolute(value: string | null, base: URL): string | null {
  if (!value) return null;
  try {
    return new URL(value, base).href;
  } catch {
    return null;
  }
}

/** Identifiant d'un `<style>` : l'id du serveur de dev, sinon son contenu. */
function styleId(style: HTMLStyleElement): string {
  return style.dataset.viteDevId ?? style.textContent ?? '';
}

function whenLoaded(link: HTMLLinkElement): Promise<void> {
  return new Promise((resolve) => {
    const done = (): void => resolve();
    link.addEventListener('load', done, { once: true });
    link.addEventListener('error', done, { once: true });
    window.setTimeout(done, STYLESHEET_TIMEOUT_MS);
  });
}

/**
 * Ajoute au document les feuilles de style et les modules de `page` qui lui manquent. Résolu
 * quand les nouvelles feuilles sont chargées (la fenêtre ne s'affiche pas sans ses styles).
 */
export function adoptAssets(page: Document, base: URL): Promise<void> {
  const head = document.head;
  const pending: Promise<void>[] = [];

  const links = new Set(
    [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href),
  );
  for (const source of page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    const href = absolute(source.getAttribute('href'), base);
    if (!href || links.has(href)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    pending.push(whenLoaded(link));
    head.append(link);
    links.add(href);
  }

  const styles = new Set([...document.querySelectorAll('style')].map(styleId));
  for (const source of page.head.querySelectorAll('style')) {
    const id = styleId(source);
    if (styles.has(id)) continue;
    head.append(document.importNode(source, true));
    styles.add(id);
  }

  // Un script importé par l'analyseur ne s'exécute jamais : on en crée un neuf.
  const scripts = new Set(
    [...document.querySelectorAll<HTMLScriptElement>('script[src]')].map((s) => s.src),
  );
  for (const source of page.querySelectorAll<HTMLScriptElement>('script[type="module"][src]')) {
    const src = absolute(source.getAttribute('src'), base);
    if (!src || scripts.has(src)) continue;
    const script = document.createElement('script');
    script.type = 'module';
    script.src = src;
    head.append(script);
    scripts.add(src);
  }

  return Promise.all(pending).then(() => undefined);
}
