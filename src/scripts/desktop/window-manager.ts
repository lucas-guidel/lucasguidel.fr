/**
 * Gestionnaire de fenêtres du bureau.
 *
 * Chaque appli a sa page statique, qui rend le bureau avec sa fenêtre ouverte (lien direct, site
 * utilisable sans JS). Ici, un clic sur une appli charge sa page, en extrait la fenêtre et l'ajoute
 * au bureau sans recharger. Une fenêtre par appli ; une étude de cas s'ouvre dans la fenêtre
 * Projets.
 *
 * - Bureau (>= 64rem) : plusieurs fenêtres, déplacer (barre de titre), redimensionner (coin),
 *   premier plan au clic, réduire dans le dock, agrandir (bouton ou double-clic sur la barre).
 * - Mobile : une appli à la fois, en plein écran.
 * - Adresse : celle de la fenêtre au premier plan. Ouvrir ajoute une entrée d'historique, le retour
 *   referme ce qu'elle avait ouvert.
 * - La disposition est gardée pour la session : un rechargement ou un changement de langue la
 *   restaure.
 */
import { LOCALES } from '@/i18n/locales';
import { playSound } from '@/scripts/sound/sounds';
import { adoptAssets, loadPage, prefetch } from './loader';
import { fadeAway, fadeIn, growFromIcon, morphFrom, shrinkToIcon } from './motion';
import {
  appForPath,
  currentLocale,
  homePath,
  isHomePath,
  readPaths,
  type LocalizedPaths,
} from './routes';
import { mountScope, unmountScope } from './scope';

const DESKTOP = window.matchMedia('(min-width: 64rem)');
const STORAGE_KEY = 'lg:desktop';
/** Décalage de chaque nouvelle fenêtre par rapport à la précédente, comme sur macOS. */
const CASCADE_PX = 28;
/** Taille minimale d'une fenêtre redimensionnée (rem). */
const MIN_SIZE_REM = { w: 22, h: 16 } as const;
/** Part d'une fenêtre qui reste toujours à l'écran quand on la déplace (px). */
const KEEP_VISIBLE_PX = 96;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DesktopWindow {
  key: string;
  el: HTMLElement;
  /** Chemin affiché par la fenêtre (adresse + recherche). */
  url: string;
  /** Titre de l'onglet quand la fenêtre est au premier plan. */
  title: string;
  paths: LocalizedPaths;
  rect: Rect | null;
  minimized: boolean;
  maximized: boolean;
  closing: boolean;
  controller: AbortController;
}

interface EntryState {
  desktop: true;
  /** Fenêtre ouverte par cette entrée d'historique : le retour la referme. */
  opened: string | null;
}

interface OpenOptions {
  history: 'push' | 'none';
  animate: boolean;
  focus: boolean;
  /** Restauration : la fenêtre se range sous celle-ci au lieu de passer au premier plan. */
  below?: DesktopWindow | undefined;
  /**
   * Lien vers l'adresse de la fenêtre déjà ouverte (pas l'icône du dock) : la fenêtre reçoit
   * `site:window-reveal` pour revenir à l'état de son adresse (note choisie dans Notes).
   */
  reveal?: boolean;
}

interface SavedWindow {
  key: string;
  url: string;
  paths: LocalizedPaths;
  rect: Rect | null;
  minimized: boolean;
  maximized: boolean;
}

/** Fenêtres de l'arrière vers l'avant. */
const stack: DesktopWindow[] = [];
const opening = new Set<string>();
let layer: HTMLElement | undefined;
/**
 * Page affichée quand aucune fenêtre n'est au premier plan : le bureau, ou la page chargée si
 * elle n'est ni une appli ni l'accueil (404) : son adresse et son titre restent alors en place.
 */
const base = { url: '', title: '' };
let entry: EntryState = { desktop: true, opened: null };

/* ---------- Outils ---------- */

function rem(value: number): number {
  return value * parseFloat(getComputedStyle(document.documentElement).fontSize);
}

function pathOf(url: URL): string {
  return url.pathname + url.search;
}

function find(key: string): DesktopWindow | undefined {
  return stack.find((win) => win.key === key);
}

function front(): DesktopWindow | undefined {
  return stack.findLast((win) => !win.minimized && !win.closing);
}

function part<T extends HTMLElement>(win: DesktopWindow, name: string): T | null {
  return win.el.querySelector<T>(`[data-window-${name}]`);
}

function action(win: DesktopWindow, name: 'close' | 'minimize' | 'maximize'): HTMLElement | null {
  return win.el.querySelector<HTMLElement>(`[data-window-action="${name}"]`);
}

function dockLink(key: string): HTMLElement | null {
  const links = document.querySelectorAll<HTMLElement>(`[data-dock-app="${key}"]`);
  return [...links].find((link) => link.getClientRects().length > 0) ?? null;
}

function isEditable(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select'))
  );
}

function isControl(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('a, button, input, textarea, select') !== null;
}

/* ---------- Géométrie (bureau) ---------- */

function workArea(): { top: number; width: number; height: number } {
  const menubar = document.querySelector('.menubar')?.getBoundingClientRect().height ?? 0;
  return { top: menubar, width: window.innerWidth, height: window.innerHeight };
}

function clamp(rect: Rect): Rect {
  const area = workArea();
  const w = Math.min(Math.max(rect.w, rem(MIN_SIZE_REM.w)), area.width);
  const h = Math.min(Math.max(rect.h, rem(MIN_SIZE_REM.h)), area.height - area.top);
  const x = Math.min(Math.max(rect.x, KEEP_VISIBLE_PX - w), area.width - KEEP_VISIBLE_PX);
  const y = Math.min(Math.max(rect.y, area.top), area.height - KEEP_VISIBLE_PX / 2);
  return { x, y, w, h };
}

/** Boîte de la fenêtre hors transformations (les animations n'y comptent pas). */
function measure(el: HTMLElement): Rect {
  return {
    x: el.offsetLeft,
    y: el.offsetTop,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
}

function applyRect(win: DesktopWindow): void {
  if (!win.rect) return;
  const { style } = win.el;
  style.setProperty('--win-x', `${Math.round(win.rect.x)}px`);
  style.setProperty('--win-y', `${Math.round(win.rect.y)}px`);
  style.setProperty('--win-w', `${Math.round(win.rect.w)}px`);
  style.setProperty('--win-h', `${Math.round(win.rect.h)}px`);
  win.el.dataset.managed = '';
}

/** Première place d'une fenêtre : la position par défaut du CSS, décalée en cascade. */
function place(win: DesktopWindow): void {
  delete win.el.dataset.managed;
  const base = measure(win.el);
  const others = stack.filter((other) => other !== win && other.rect && !other.minimized).length;
  const area = workArea();
  let step = others;
  // La cascade repart du coin quand elle sortirait de l'écran.
  while (step > 0 && base.y + step * CASCADE_PX + base.h > area.height) step -= 6;
  const offset = Math.max(step, 0) * CASCADE_PX;
  const x = base.x + offset;
  const y = base.y + offset;
  // Décalée, elle rétrécit pour garder la même marge que la première avec le bord de l'écran.
  const right = area.width - (base.x + base.w);
  const bottom = area.height - (base.y + base.h);
  win.rect = clamp({
    x,
    y,
    w: Math.min(base.w, area.width - right - x),
    h: Math.min(base.h, area.height - bottom - y),
  });
  applyRect(win);
}

function setMaximized(win: DesktopWindow, maximized: boolean, animate = true): void {
  const before = win.el.getBoundingClientRect();
  win.maximized = maximized;
  win.el.toggleAttribute('data-maximized', maximized);
  action(win, 'maximize')?.setAttribute('aria-pressed', String(maximized));
  if (animate) morphFrom(win.el, before);
}

/* ---------- Déplacer, redimensionner ---------- */

type Gesture = 'move' | 'resize';

function track(win: DesktopWindow, gesture: Gesture, event: PointerEvent): void {
  if (!DESKTOP.matches || !win.rect || win.maximized || event.button !== 0) return;
  if (gesture === 'move' && isControl(event.target)) return;
  const handle = event.currentTarget;
  if (!(handle instanceof HTMLElement)) return;

  event.preventDefault();
  handle.setPointerCapture(event.pointerId);
  document.documentElement.dataset.dragging = gesture;
  const start = { x: event.clientX, y: event.clientY, rect: { ...win.rect } };
  let latest = event;
  let frame = 0;

  const apply = (): void => {
    frame = 0;
    const dx = latest.clientX - start.x;
    const dy = latest.clientY - start.y;
    const area = workArea();
    win.rect =
      gesture === 'move'
        ? clamp({ ...start.rect, x: start.rect.x + dx, y: start.rect.y + dy })
        : clamp({
            ...start.rect,
            w: Math.min(start.rect.w + dx, area.width - start.rect.x),
            h: Math.min(start.rect.h + dy, area.height - start.rect.y),
          });
    applyRect(win);
  };
  const move = (next: PointerEvent): void => {
    latest = next;
    if (frame === 0) frame = requestAnimationFrame(apply);
  };
  const end = (): void => {
    if (frame !== 0) cancelAnimationFrame(frame);
    apply();
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', end);
    handle.removeEventListener('pointercancel', end);
    delete document.documentElement.dataset.dragging;
    save();
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', end);
  handle.addEventListener('pointercancel', end);
}

/* ---------- Premier plan, interface ---------- */

function restack(): void {
  const top = front();
  stack.forEach((win, index) => {
    win.el.style.setProperty('--win-z', String(index));
    win.el.toggleAttribute('data-front', win === top);
  });
}

function syncInterface(): void {
  const top = front();
  document.title = top?.title ?? base.title;

  const appName = document.querySelector<HTMLElement>('[data-menubar-app]');
  if (appName) appName.textContent = top?.el.dataset.appName ?? appName.dataset.desktopName ?? '';

  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-lang-link]')) {
    const locale = LOCALES.find((code) => code === link.hreflang);
    if (locale) link.href = top?.paths[locale] ?? homePath(locale);
  }

  for (const link of document.querySelectorAll<HTMLElement>('[data-dock-app]')) {
    const key = link.dataset.dockApp ?? '';
    const win = find(key);
    link.toggleAttribute('data-open', win !== undefined && !win.closing);
    if (top?.key === key) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

/** L'adresse suit la fenêtre au premier plan, sans nouvelle entrée d'historique. */
function replaceAddress(): void {
  const url = front()?.url ?? base.url;
  history.replaceState(entry, '', url === pathOf(new URL(location.href)) ? null : url);
}

/** Ordre, dock, barre de menus, adresse et session remis d'accord avec l'état des fenêtres. */
function refresh(): void {
  restack();
  syncInterface();
  replaceAddress();
  save();
}

function raise(win: DesktopWindow): void {
  if (win.closing || front() === win) return;
  stack.splice(stack.indexOf(win), 1);
  stack.push(win);
  refresh();
}

function focusTitle(win: DesktopWindow): void {
  part<HTMLElement>(win, 'title')?.focus({ preventScroll: true });
}

/* ---------- Fenêtres ---------- */

function wire(win: DesktopWindow): void {
  const { signal } = win.controller;
  const listen = <K extends keyof HTMLElementEventMap>(
    target: HTMLElement | null,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    capture = false,
  ): void => target?.addEventListener(type, handler, { signal, capture });

  listen(action(win, 'close'), 'click', (event) => {
    event.preventDefault();
    void close(win, { history: true });
  });

  const minimizeButton = action(win, 'minimize');
  const maximizeButton = action(win, 'maximize');
  for (const button of [minimizeButton, maximizeButton]) {
    if (button instanceof HTMLButtonElement) button.disabled = false;
  }
  listen(minimizeButton, 'click', () => void minimize(win));
  listen(maximizeButton, 'click', () => setMaximized(win, !win.maximized));

  const bar = part<HTMLElement>(win, 'bar');
  listen(bar, 'pointerdown', (event) => track(win, 'move', event));
  listen(bar, 'dblclick', (event) => {
    if (DESKTOP.matches && !isControl(event.target)) setMaximized(win, !win.maximized);
  });
  listen(part<HTMLElement>(win, 'resize'), 'pointerdown', (event) => track(win, 'resize', event));

  // Un clic ou le focus clavier dans une fenêtre la passe au premier plan.
  listen(win.el, 'pointerdown', () => raise(win), true);
  listen(win.el, 'focusin', () => {
    if (front() !== win) raise(win);
  });
}

function adopt(el: HTMLElement, url: string, title: string, paths: LocalizedPaths): DesktopWindow {
  const win: DesktopWindow = {
    key: el.dataset.window ?? '',
    el,
    url,
    title,
    paths,
    rect: null,
    minimized: false,
    maximized: false,
    closing: false,
    controller: new AbortController(),
  };
  stack.push(win);
  wire(win);
  return win;
}

/** Copie d'un nœud de la page chargée, sans ses `<script>` (exécutés par `adoptAssets`). */
function importClean<T extends Node>(node: T): T {
  const copy = document.importNode(node, true);
  if (copy instanceof Element) copy.querySelectorAll('script').forEach((script) => script.remove());
  return copy;
}

/** Fenêtre de l'appli `key` extraite de sa page, styles et scripts compris. */
async function fetchWindow(
  url: URL,
  key: string,
): Promise<{ page: Document; source: HTMLElement } | null> {
  try {
    const page = await loadPage(url);
    const source = page.querySelector<HTMLElement>('[data-window]');
    if (!source || source.dataset.window !== key) return null;
    await adoptAssets(page, url);
    return { page, source };
  } catch {
    return null;
  }
}

function pushEntry(url: string, opened: string | null): void {
  entry = { desktop: true, opened };
  history.pushState(entry, '', url);
}

async function open(url: URL, key: string, options: OpenOptions): Promise<DesktopWindow | null> {
  const target = layer;
  if (!target) return null;
  const existing = find(key);
  if (existing && !existing.closing) {
    if (existing.url !== pathOf(url)) return navigate(existing, url, options);
    if (existing.minimized) restore(existing);
    else raise(existing);
    if (options.reveal) existing.el.dispatchEvent(new CustomEvent('site:window-reveal'));
    if (options.focus) focusTitle(existing);
    return existing;
  }
  if (opening.has(key)) return null;
  opening.add(key);
  const loaded = await fetchWindow(url, key);
  opening.delete(key);
  if (!loaded) {
    // Page absente ou inattendue : le navigateur l'affiche normalement.
    location.assign(url.href);
    return null;
  }

  // Mobile : une appli à la fois.
  if (!DESKTOP.matches) {
    for (const other of [...stack]) void close(other, { history: false, animate: false });
  }

  const el = importClean(loaded.source);
  el.dataset.dynamic = '';
  el.removeAttribute('data-front');
  target.append(el);
  const win = adopt(el, pathOf(url), loaded.page.title, readPaths(loaded.page.body));
  if (options.below) {
    stack.splice(stack.indexOf(win), 1);
    stack.splice(stack.indexOf(options.below), 0, win);
  }
  if (DESKTOP.matches) place(win);
  mountScope(el);

  if (options.history === 'push') pushEntry(win.url, key);
  restack();
  syncInterface();
  if (options.history === 'none') replaceAddress();
  if (options.animate) {
    growFromIcon(el, key);
    playSound('open');
  }
  if (options.focus) focusTitle(win);
  save();
  document.dispatchEvent(new CustomEvent('site:window-open', { detail: key }));
  return win;
}

/** Autre page de la même appli dans sa fenêtre (étude de cas, retour à la liste). */
async function navigate(
  win: DesktopWindow,
  url: URL,
  options: OpenOptions,
): Promise<DesktopWindow | null> {
  const loaded = await fetchWindow(url, win.key);
  if (!loaded) {
    location.assign(url.href);
    return null;
  }
  const body = part<HTMLElement>(win, 'body');
  const nextBody = loaded.source.querySelector('[data-window-body]');
  const title = part<HTMLElement>(win, 'title');
  const nextTitle = loaded.source.querySelector('[data-window-title]');
  if (!body || !nextBody) {
    location.assign(url.href);
    return null;
  }

  unmountScope(win.el);
  body.replaceChildren(...[...nextBody.childNodes].map((node) => importClean(node)));
  body.scrollTop = 0;
  if (title && nextTitle) title.textContent = nextTitle.textContent;
  const toolbar = part<HTMLElement>(win, 'toolbar');
  const nextToolbar = loaded.source.querySelector('[data-window-toolbar]');
  if (toolbar && nextToolbar) {
    toolbar.replaceChildren(...[...nextToolbar.childNodes].map((node) => importClean(node)));
  }
  const closeLabel = loaded.source
    .querySelector('[data-window-action="close"]')
    ?.getAttribute('aria-label');
  if (closeLabel) action(win, 'close')?.setAttribute('aria-label', closeLabel);
  win.url = pathOf(url);
  win.title = loaded.page.title;
  win.paths = readPaths(loaded.page.body);
  mountScope(win.el);

  if (options.history === 'push') pushEntry(win.url, null);
  if (win.minimized) restore(win);
  else raise(win);
  refresh();
  if (options.animate) fadeIn(body);
  if (options.focus)
    (body.querySelector<HTMLElement>('[data-page-title]') ?? title)?.focus({
      preventScroll: true,
    });
  return win;
}

async function close(
  win: DesktopWindow,
  { history: updateHistory, animate = true }: { history: boolean; animate?: boolean },
): Promise<void> {
  if (win.closing) return;
  const hadFocus = win.el.contains(document.activeElement);
  win.closing = true;
  restack();
  syncInterface();
  if (updateHistory) {
    if (entry.opened === win.key) entry = { ...entry, opened: null };
    replaceAddress();
  }

  if (animate && !win.minimized) playSound('close');
  const release = animate && !win.minimized ? await fadeAway(win.el) : undefined;
  unmountScope(win.el);
  win.controller.abort();
  win.el.remove();
  release?.();
  stack.splice(stack.indexOf(win), 1);
  syncInterface();
  save();

  if (hadFocus) {
    const next = front();
    if (next && DESKTOP.matches) focusTitle(next);
    else dockLink(win.key)?.focus();
  }
}

async function minimize(win: DesktopWindow): Promise<void> {
  if (win.minimized || win.closing) return;
  const hadFocus = win.el.contains(document.activeElement);
  win.minimized = true;
  refresh();
  playSound('minimize');
  const release = await shrinkToIcon(win.el, win.key);
  // Rouverte entre-temps : on la laisse visible.
  if (win.minimized) win.el.dataset.minimized = '';
  release();
  if (hadFocus) dockLink(win.key)?.focus();
}

function restore(win: DesktopWindow): void {
  stack.splice(stack.indexOf(win), 1);
  stack.push(win);
  win.minimized = false;
  delete win.el.dataset.minimized;
  refresh();
  growFromIcon(win.el, win.key);
  playSound('restore');
}

/** « Afficher le bureau » (monogramme LG) : toutes les fenêtres rejoignent le dock. */
function showDesktop(): void {
  const visible = stack.filter((win) => !win.minimized && !win.closing);
  if (visible.length === 0) return;
  pushEntry(homePath(), null);
  for (const win of visible) void minimize(win);
}

/**
 * Ouvre une adresse du site comme un lien cliqué (Spotlight, menu LG) : la fenêtre de l'appli,
 * le bureau, ou la page elle-même si ce n'est ni l'un ni l'autre.
 */
export function openAddress(href: string): void {
  const url = new URL(href, location.origin);
  const key = appForPath(url.pathname);
  if (layer && key) {
    void open(url, key, { history: 'push', animate: true, focus: true, reveal: true });
  } else if (layer && isHomePath(url.pathname)) {
    showDesktop();
  } else {
    location.assign(url.href);
  }
}

/** Un dialogue (Spotlight, À propos de Lucas) ou l'écran de verrouillage a la main. */
function overlayOpen(): boolean {
  return (
    document.documentElement.dataset.lock !== undefined ||
    document.querySelector('dialog[open]') !== null
  );
}

/* ---------- Session ---------- */

function isRect(value: unknown): value is Rect {
  if (typeof value !== 'object' || value === null) return false;
  return ['x', 'y', 'w', 'h'].every((name) => typeof Reflect.get(value, name) === 'number');
}

function isSaved(value: unknown): value is SavedWindow {
  if (typeof value !== 'object' || value === null) return false;
  const rect: unknown = Reflect.get(value, 'rect');
  const paths: unknown = Reflect.get(value, 'paths');
  return (
    typeof Reflect.get(value, 'key') === 'string' &&
    typeof Reflect.get(value, 'url') === 'string' &&
    typeof Reflect.get(value, 'minimized') === 'boolean' &&
    typeof Reflect.get(value, 'maximized') === 'boolean' &&
    typeof paths === 'object' &&
    paths !== null &&
    (rect === null || isRect(rect))
  );
}

function save(): void {
  const saved: SavedWindow[] = stack
    .filter((win) => !win.closing)
    .map(({ key, url, paths, rect, minimized, maximized }) => ({
      key,
      url,
      paths,
      rect,
      minimized,
      maximized,
    }));
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Stockage indisponible (navigation privée, quota) : la disposition ne sera pas restaurée.
  }
}

function load(): SavedWindow[] {
  try {
    const parsed: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isSaved) : [];
  } catch {
    return [];
  }
}

function applySaved(win: DesktopWindow, saved: SavedWindow): void {
  if (saved.rect) {
    win.rect = clamp(saved.rect);
    applyRect(win);
  }
  if (saved.maximized) setMaximized(win, true, false);
}

/** Rouvre les fenêtres de la session, sans animation ; la fenêtre de l'adresse reste devant. */
async function restoreSession(initial: DesktopWindow | undefined): Promise<void> {
  const locale = currentLocale();
  const saved = load();
  const targets = saved.flatMap((item) => {
    if (item.key === initial?.key) return [];
    const url = new URL(item.paths[locale] ?? item.url, location.origin);
    return appForPath(url.pathname, locale) === item.key ? [{ item, url }] : [];
  });
  targets.forEach(({ url }) => prefetch(url));

  const own = saved.find((item) => item.key === initial?.key);
  if (initial && own) applySaved(initial, own);

  for (const { item, url } of targets) {
    const win = await open(url, item.key, {
      history: 'none',
      animate: false,
      focus: false,
      below: initial,
    });
    if (!win) continue;
    applySaved(win, item);
    if (item.minimized) {
      win.minimized = true;
      win.el.dataset.minimized = '';
    }
  }
  refresh();
}

/* ---------- Événements du document ---------- */

function onClick(event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement)) return;
  if ((link.target && link.target !== '_self') || link.hasAttribute('download')) return;
  // Lien qui doit charger la page (alerte 404) : comportement normal.
  if (link.hasAttribute('data-reload')) return;

  const url = new URL(link.href);
  if (url.origin !== location.origin) return;
  // Ancre dans la page (lien d'évitement) et changement de langue : comportement normal.
  if (pathOf(url) === pathOf(new URL(location.href)) && url.hash) return;
  if (link.hreflang && link.hreflang !== currentLocale()) {
    save();
    return;
  }

  const key = appForPath(url.pathname);
  if (key) {
    event.preventDefault();
    const docked = link.dataset.dockApp ? find(key) : undefined;
    // Icône du dock d'une appli déjà ouverte : on la ramène telle quelle.
    const target = docked ? new URL(docked.url, location.origin) : url;
    void open(target, key, { history: 'push', animate: true, focus: true, reveal: !docked });
  } else if (isHomePath(url.pathname)) {
    event.preventDefault();
    showDesktop();
  }
}

function onPopState(event: PopStateEvent): void {
  const previous = entry;
  const state: unknown = event.state;
  const opened: unknown =
    typeof state === 'object' && state !== null ? Reflect.get(state, 'opened') : null;
  entry = { desktop: true, opened: typeof opened === 'string' ? opened : null };

  const url = new URL(location.href);
  const key = appForPath(url.pathname);
  if (!key && !isHomePath(url.pathname)) {
    location.reload();
    return;
  }
  if (previous.opened && previous.opened !== key) {
    const opened = find(previous.opened);
    if (opened) void close(opened, { history: false });
  }
  if (key) void open(url, key, { history: 'none', animate: true, focus: true });
  else syncInterface();
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || event.defaultPrevented || isEditable(event.target)) return;
  if (overlayOpen()) return;
  const top = front();
  if (!top) return;
  event.preventDefault();
  void close(top, { history: true });
}

function onIntent(event: Event): void {
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || link.target === '_blank') return;
  const url = new URL(link.href);
  if (
    url.origin === location.origin &&
    appForPath(url.pathname) &&
    pathOf(url) !== pathOf(new URL(location.href))
  ) {
    prefetch(url);
  }
}

function onResize(): void {
  for (const win of stack) {
    if (!DESKTOP.matches) continue;
    if (win.rect) {
      win.rect = clamp(win.rect);
      applyRect(win);
    } else {
      place(win);
    }
  }
}

export function initWindowManager(): void {
  const found = document.querySelector<HTMLElement>('[data-windows]');
  if (!found) return;
  layer = found;

  for (const scope of document.querySelectorAll<HTMLElement>('[data-scope]')) mountScope(scope);

  const initialEl = layer.querySelector<HTMLElement>('[data-window]');
  const initial = initialEl
    ? adopt(initialEl, pathOf(new URL(location.href)), document.title, readPaths(document.body))
    : undefined;
  if (initial) {
    if (DESKTOP.matches) {
      initial.rect = clamp(measure(initial.el));
      applyRect(initial);
    }
    mountScope(initial.el);
  }

  const current = new URL(location.href);
  const standalone = !initial && !isHomePath(current.pathname);
  base.url = standalone ? pathOf(current) : homePath();
  base.title = standalone ? document.title : (document.body.dataset.desktopTitle ?? document.title);

  history.replaceState(entry, '');
  restack();
  syncInterface();

  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('pointerover', onIntent);
  document.addEventListener('focusin', onIntent);
  window.addEventListener('popstate', onPopState);
  window.addEventListener('pagehide', () => {
    if (!standalone || stack.length > 0) save();
  });
  let frame = 0;
  window.addEventListener('resize', () => {
    if (frame === 0)
      frame = requestAnimationFrame(() => {
        frame = 0;
        onResize();
      });
  });

  // Page à part (404) : on ne rouvre pas la session par-dessus, et on ne l'efface pas non plus.
  if (standalone) return;
  if (DESKTOP.matches) void restoreSession(initial);
  else save();
}
