import { onScopeLoad } from '@/scripts/desktop/scope';
import { REDUCED_MOTION } from '@/scripts/motion/reduced-motion';
import { playSound } from '@/scripts/sound/sounds';

/**
 * Jeu Liane (`VineView.astro`). Une grille de `SIZE` x `SIZE` cases ; la liane avance d'une case
 * à chaque pas, plus vite à mesure qu'elle grandit. Une feuille cueillie = une case de plus. Elle
 * perd en sortant du cadre ou en se mordant.
 *
 * Rendu sur canvas, couleurs lues dans les tokens (`--matter-*`, `--line`) : suivent l'accent et
 * le thème. Entre deux pas, la tête et la queue glissent d'une case à l'autre (sauf animations
 * réduites). La partie se met en pause quand la fenêtre perd le focus ou que l'onglet est caché.
 * Record gardé dans le navigateur.
 */
const SIZE = 15;
const START_STEP_MS = 160;
const MIN_STEP_MS = 85;
const STEP_GAIN_MS = 4;
const BEST_KEY = 'lg:vine-best';
const SWIPE_PX = 24;

type Dir = 'up' | 'down' | 'left' | 'right';
type Status = 'ready' | 'playing' | 'paused' | 'over';

interface Cell {
  x: number;
  y: number;
}

const MOVES: Record<Dir, Cell> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** Touches (position physique : ZQSD en AZERTY = WASD en QWERTY). */
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};

function isDir(value: string | undefined): value is Dir {
  return value === 'up' || value === 'down' || value === 'left' || value === 'right';
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(best: number): void {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Stockage indisponible : le record vaut pour cette visite.
  }
}

interface Palette {
  stem: string;
  stemLight: string;
  leaf: string;
  leafDark: string;
  bud: string;
  grid: string;
}

onScopeLoad(({ root }) => {
  const game = root.querySelector<HTMLElement>('[data-vine]');
  const board = game?.querySelector<HTMLElement>('[data-vine-board]');
  const canvas = game?.querySelector<HTMLCanvasElement>('[data-vine-canvas]');
  const ctx = canvas?.getContext('2d');
  if (!game || !board || !canvas || !ctx) return;

  const overlay = game.querySelector<HTMLElement>('[data-vine-overlay]');
  const message = game.querySelector<HTMLElement>('[data-vine-message]');
  const play = game.querySelector<HTMLButtonElement>('[data-vine-play]');
  const scoreOut = game.querySelector<HTMLElement>('[data-vine-score]');
  const bestOut = game.querySelector<HTMLElement>('[data-vine-best]');
  const status = game.querySelector<HTMLElement>('[data-vine-status]');
  const pad = game.querySelector<HTMLElement>('[data-vine-pad]');
  game.querySelector<HTMLElement>('[data-vine-nojs]')?.setAttribute('hidden', '');
  if (play) play.hidden = false;
  if (pad) pad.hidden = !window.matchMedia('(pointer: coarse)').matches;
  board.tabIndex = 0;

  const controller = new AbortController();
  const { signal } = controller;

  /** Accord du nombre de feuilles (« 0 feuille » en français, « 0 leaves » en anglais). */
  const plural = new Intl.PluralRules(document.documentElement.lang);
  let state: Status = 'ready';
  let body: Cell[] = [];
  let previousTail: Cell = { x: 0, y: 0 };
  let dir: Dir = 'right';
  let queue: Dir[] = [];
  let leaf: Cell | null = null;
  let score = 0;
  let best = readBest();
  let stepMs = START_STEP_MS;
  let elapsed = 0;
  let last = 0;
  let frame = 0;
  let palette: Palette | null = null;
  let px = 0;

  /* ---------- Couleurs et taille ---------- */

  /** Couleur résolue d'un token (un `color-mix` devient une couleur que le canvas comprend). */
  const probe = document.createElement('span');
  probe.hidden = true;
  game.append(probe);
  const resolve = (token: string): string => {
    probe.style.color = `var(${token})`;
    return getComputedStyle(probe).color;
  };
  const readPalette = (): Palette => ({
    stem: resolve('--matter-700'),
    stemLight: resolve('--matter-500'),
    leaf: resolve('--matter-400'),
    leafDark: resolve('--matter-600'),
    bud: resolve('--matter-300'),
    grid: resolve('--line'),
  });

  // Taille de mise en page (pas `getBoundingClientRect`, faussé pendant l'ouverture animée).
  const resize = (): void => {
    const side = board.clientWidth;
    if (side === 0) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(side * ratio);
    canvas.height = canvas.width;
    px = canvas.width / SIZE;
    draw(1);
  };

  /* ---------- Règles ---------- */

  const same = (a: Cell, b: Cell): boolean => a.x === b.x && a.y === b.y;

  const placeLeaf = (): Cell | null => {
    const free: Cell[] = [];
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        if (!body.some((cell) => cell.x === x && cell.y === y)) free.push({ x, y });
      }
    }
    return free[Math.floor(Math.random() * free.length)] ?? null;
  };

  const reset = (): void => {
    const mid = Math.floor(SIZE / 2);
    body = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid },
    ];
    previousTail = { x: mid - 3, y: mid };
    dir = 'right';
    queue = [];
    score = 0;
    stepMs = START_STEP_MS;
    elapsed = 0;
    leaf = placeLeaf();
    showScore();
  };

  const showScore = (): void => {
    if (scoreOut) scoreOut.textContent = String(score);
    if (bestOut) bestOut.textContent = String(best);
  };

  /** Un pas : la tête avance ; sur une feuille, la queue reste (la liane grandit). */
  const step = (): void => {
    const next = queue.shift();
    if (next) dir = next;
    const head = body[0];
    if (!head) return;
    const move = MOVES[dir];
    const target = { x: head.x + move.x, y: head.y + move.y };
    const grows = leaf !== null && same(target, leaf);
    // La queue part en même temps : la tête peut prendre sa place, sauf si la liane grandit.
    const blocking = grows ? body : body.slice(0, -1);
    const outside = target.x < 0 || target.y < 0 || target.x >= SIZE || target.y >= SIZE;
    if (outside || blocking.some((cell) => same(cell, target))) {
      end();
      return;
    }
    const tail = body[body.length - 1] ?? target;
    body.unshift(target);
    if (grows) {
      previousTail = tail;
      score += 1;
      stepMs = Math.max(MIN_STEP_MS, stepMs - STEP_GAIN_MS);
      leaf = placeLeaf();
      playSound('eat');
      showScore();
      if (!leaf) end();
    } else {
      previousTail = body.pop() ?? tail;
    }
  };

  /* ---------- États ---------- */

  const setOverlay = (text: string | null, label?: string): void => {
    if (!overlay) return;
    overlay.hidden = text === null;
    if (message && text !== null) message.textContent = text;
    if (play && label) play.textContent = label;
  };

  const start = (): void => {
    if (state === 'ready' || state === 'over') reset();
    state = 'playing';
    setOverlay(null);
    board.focus({ preventScroll: true });
    last = performance.now();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(loop);
  };

  const pause = (): void => {
    if (state !== 'playing') return;
    state = 'paused';
    cancelAnimationFrame(frame);
    setOverlay(game.dataset.msgPaused ?? '', game.dataset.labelResume);
    draw(1);
  };

  const end = (): void => {
    state = 'over';
    cancelAnimationFrame(frame);
    playSound('gameover');
    const record = score > best;
    if (record) {
      best = score;
      saveBest(best);
    }
    showScore();
    const lines = [
      game.dataset.msgOver ?? '',
      (
        (plural.select(score) === 'one' ? game.dataset.msgResultOne : game.dataset.msgResult) ?? ''
      ).replace('{n}', String(score)),
      record ? (game.dataset.msgBest ?? '') : '',
    ].filter(Boolean);
    setOverlay(lines.join('\n'), game.dataset.labelRestart);
    if (status) status.textContent = lines.join(' ');
    draw(1);
    play?.focus({ preventScroll: true });
  };

  const turn = (next: Dir): void => {
    if (state !== 'playing') return;
    // Deux virages d'avance au plus ; jamais un demi-tour sur soi-même.
    const current = queue[queue.length - 1] ?? dir;
    if (next === current || next === OPPOSITE[current] || queue.length >= 2) return;
    queue.push(next);
  };

  /* ---------- Boucle et dessin ---------- */

  const loop = (now: number): void => {
    if (state !== 'playing') return;
    elapsed += Math.min(now - last, 250);
    last = now;
    while (elapsed >= stepMs && state === 'playing') {
      elapsed -= stepMs;
      step();
    }
    if (state !== 'playing') return;
    draw(REDUCED_MOTION.matches ? 1 : elapsed / stepMs);
    frame = requestAnimationFrame(loop);
  };

  const center = (cell: Cell): { x: number; y: number } => ({
    x: (cell.x + 0.5) * px,
    y: (cell.y + 0.5) * px,
  });

  const lerp = (a: Cell, b: Cell, t: number): { x: number; y: number } => {
    const from = center(a);
    const to = center(b);
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
  };

  /** Feuille en amande, nervure au milieu, orientée selon `angle`. */
  const drawLeaf = (x: number, y: number, length: number, angle: number, colors: Palette): void => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(length * 0.5, -length * 0.42, length, 0);
    ctx.quadraticCurveTo(length * 0.5, length * 0.42, 0, 0);
    ctx.fillStyle = colors.leaf;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(length * 0.1, 0);
    ctx.lineTo(length * 0.85, 0);
    ctx.strokeStyle = colors.leafDark;
    ctx.lineWidth = Math.max(1, length * 0.06);
    ctx.stroke();
    ctx.restore();
  };

  /** `t` : avancée entre deux pas (0 = pas précédent, 1 = pas actuel). */
  const draw = (t: number): void => {
    if (px === 0) return;
    palette ??= readPalette();
    const colors = palette;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Points de la grille, discrets.
    ctx.fillStyle = colors.grid;
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        ctx.beginPath();
        ctx.arc((x + 0.5) * px, (y + 0.5) * px, px * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Feuille à cueillir.
    if (leaf) {
      const { x, y } = center(leaf);
      drawLeaf(x - px * 0.42, y + px * 0.26, px * 0.95, -Math.PI / 5, colors);
    }

    const head = body[0];
    const neck = body[1];
    const tail = body[body.length - 1];
    if (!head || !neck || !tail) return;

    // Tige : de la queue (qui glisse) à la tête (qui glisse), en passant par chaque case.
    const points = [
      lerp(previousTail, tail, t),
      ...body
        .slice(1, -1)
        .reverse()
        .map((cell) => center(cell)),
      lerp(neck, head, t),
    ];
    const stroke = (width: number, color: string): void => {
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    stroke(px * 0.5, colors.stem);
    stroke(px * 0.28, colors.stemLight);

    // Feuilles le long de la tige, une case sur deux, de part et d'autre.
    body.slice(1, -1).forEach((cell, index) => {
      if (index % 2 === 1) return;
      const previous = body[index] ?? cell;
      const angle = Math.atan2(cell.y - previous.y, cell.x - previous.x);
      const side = index % 4 === 0 ? 1 : -1;
      const { x, y } = center(cell);
      drawLeaf(x, y, px * 0.62, angle + side * (Math.PI / 2.6), colors);
    });

    // Bourgeon de tête.
    const tip = lerp(neck, head, t);
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, px * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = colors.bud;
    ctx.fill();
    ctx.lineWidth = px * 0.08;
    ctx.strokeStyle = colors.stem;
    ctx.stroke();
  };

  /* ---------- Commandes ---------- */

  root.addEventListener(
    'keydown',
    (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea')) return;
      const next = KEYS[event.code];
      if (next) {
        if (!game.contains(document.activeElement)) return;
        event.preventDefault();
        if (state === 'playing') turn(next);
        return;
      }
      if (event.code === 'Space' && document.activeElement === board) {
        event.preventDefault();
        if (state === 'playing') pause();
        else start();
      }
    },
    { signal },
  );

  play?.addEventListener('click', start, { signal });
  board.addEventListener(
    'click',
    (event) => {
      if (state !== 'playing' && !(event.target instanceof HTMLButtonElement)) start();
    },
    { signal },
  );

  // Glisser du doigt (ou de la souris) sur le plateau.
  let swipe: { x: number; y: number } | null = null;
  board.addEventListener(
    'pointerdown',
    (event) => {
      if (state === 'playing') swipe = { x: event.clientX, y: event.clientY };
    },
    { signal },
  );
  board.addEventListener(
    'pointermove',
    (event) => {
      if (!swipe) return;
      const dx = event.clientX - swipe.x;
      const dy = event.clientY - swipe.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE_PX) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
      swipe = { x: event.clientX, y: event.clientY };
    },
    { signal },
  );
  const stopSwipe = (): void => {
    swipe = null;
  };
  board.addEventListener('pointerup', stopSwipe, { signal });
  board.addEventListener('pointercancel', stopSwipe, { signal });

  pad?.addEventListener(
    'pointerdown',
    (event) => {
      const button = event.target instanceof Element ? event.target.closest('button') : null;
      const next = button?.dataset.vineDir;
      if (!isDir(next)) return;
      event.preventDefault();
      if (state === 'playing') turn(next);
      else start();
    },
    { signal },
  );

  // Pause : focus parti hors de la fenêtre (autre fenêtre, bureau), onglet caché.
  root.addEventListener(
    'focusout',
    (event) => {
      if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) pause();
    },
    { signal },
  );
  document.addEventListener('visibilitychange', () => document.hidden && pause(), { signal });
  document.addEventListener(
    'site:preferences',
    () => {
      palette = null;
      draw(1);
    },
    { signal },
  );

  const observer = new ResizeObserver(resize);
  observer.observe(board);
  reset();
  resize();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    controller.abort();
    probe.remove();
  };
});
