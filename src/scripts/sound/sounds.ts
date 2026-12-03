/**
 * Sons d'effet de l'interface, synthétisés en Web Audio : aucun fichier à charger, aucune
 * dépendance, rien d'externe (CSP intacte). Courts, doux, à faible volume.
 *
 * Réglage `sound` (Réglages, bouton de la barre de menus), activé par défaut. Les navigateurs
 * n'autorisent le son qu'après un geste du visiteur : le contexte audio est créé au premier
 * clic ou à la première touche, jamais avant (pas d'avertissement dans la console). Rien ne sonne
 * quand l'onglet est caché.
 */
export type SoundName =
  | 'open'
  | 'close'
  | 'minimize'
  | 'restore'
  | 'notify'
  | 'unlock'
  | 'lock'
  | 'send'
  | 'error'
  | 'toggle'
  | 'trash'
  | 'empty'
  | 'eat'
  | 'gameover';

/** Volume général : discret, sous une notification système. */
const MASTER_VOLUME = 0.22;

let context: AudioContext | undefined;
let master: GainNode | undefined;
let noiseBuffer: AudioBuffer | undefined;

function enabled(): boolean {
  return document.documentElement.dataset.sound !== 'off' && !document.hidden;
}

/** Crée le contexte au premier geste (ou le réveille s'il a été suspendu). */
function wake(): void {
  if (typeof AudioContext === 'undefined') return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
}

/** Bruit blanc d'une seconde, partagé par les sons de souffle et de papier. */
function noise(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer) return noiseBuffer;
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buffer;
  return buffer;
}

interface ToneOptions {
  from: number;
  to?: number;
  /** Durée en secondes. */
  duration: number;
  type?: OscillatorType;
  volume?: number;
  /** Départ, en secondes après maintenant. */
  delay?: number;
}

/** Note brève : attaque douce, puis extinction exponentielle (pas de clic). */
function tone(ctx: AudioContext, out: AudioNode, options: ToneOptions): void {
  const { from, to = from, duration, type = 'sine', volume = 0.6, delay = 0 } = options;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(out);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

interface BreathOptions {
  /** Fréquence du filtre au début et à la fin : le souffle monte ou descend. */
  from: number;
  to: number;
  duration: number;
  volume?: number;
  delay?: number;
  q?: number;
}

/** Souffle filtré (glissement de fenêtre, envoi, papier). */
function breath(ctx: AudioContext, out: AudioNode, options: BreathOptions): void {
  const { from, to, duration, volume = 0.5, delay = 0, q = 1.2 } = options;
  const start = ctx.currentTime + delay;
  const source = ctx.createBufferSource();
  source.buffer = noise(ctx);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + duration * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain).connect(out);
  source.start(start, Math.random() * 0.5);
  source.stop(start + duration + 0.02);
}

/** Papier froissé : petites rafales de bruit aigu, irrégulières. */
function crumple(ctx: AudioContext, out: AudioNode, count: number, span: number): void {
  for (let i = 0; i < count; i += 1) {
    const at = (span * i) / count + Math.random() * 0.02;
    const pitch = 1800 + Math.random() * 2200;
    breath(ctx, out, {
      from: pitch,
      to: pitch * 0.8,
      duration: 0.04 + Math.random() * 0.04,
      volume: 0.35 + Math.random() * 0.3,
      delay: at,
      q: 2,
    });
  }
}

const SOUNDS: Record<SoundName, (ctx: AudioContext, out: AudioNode) => void> = {
  open: (ctx, out) => {
    tone(ctx, out, { from: 520, to: 780, duration: 0.14, volume: 0.35 });
    tone(ctx, out, { from: 1040, to: 1560, duration: 0.1, volume: 0.08 });
  },
  close: (ctx, out) => {
    tone(ctx, out, { from: 640, to: 420, duration: 0.11, volume: 0.28 });
  },
  minimize: (ctx, out) => {
    breath(ctx, out, { from: 2400, to: 500, duration: 0.24, volume: 0.45 });
  },
  restore: (ctx, out) => {
    breath(ctx, out, { from: 500, to: 2400, duration: 0.22, volume: 0.4 });
  },
  notify: (ctx, out) => {
    tone(ctx, out, { from: 880, duration: 0.35, volume: 0.32 });
    tone(ctx, out, { from: 1318.5, duration: 0.5, volume: 0.28, delay: 0.09 });
  },
  unlock: (ctx, out) => {
    [523.25, 659.25, 783.99].forEach((from, index) =>
      tone(ctx, out, { from, duration: 0.4, volume: 0.26, delay: index * 0.06 }),
    );
  },
  lock: (ctx, out) => {
    tone(ctx, out, { from: 330, to: 220, duration: 0.12, type: 'triangle', volume: 0.3 });
    breath(ctx, out, { from: 3000, to: 2000, duration: 0.04, volume: 0.25 });
  },
  send: (ctx, out) => {
    breath(ctx, out, { from: 400, to: 3200, duration: 0.32, volume: 0.45 });
    tone(ctx, out, { from: 660, to: 990, duration: 0.18, volume: 0.15, delay: 0.12 });
  },
  error: (ctx, out) => {
    tone(ctx, out, { from: 330, duration: 0.13, type: 'triangle', volume: 0.3 });
    tone(ctx, out, { from: 247, duration: 0.2, type: 'triangle', volume: 0.3, delay: 0.14 });
  },
  toggle: (ctx, out) => {
    tone(ctx, out, { from: 700, to: 900, duration: 0.08, volume: 0.3 });
  },
  trash: (ctx, out) => {
    crumple(ctx, out, 7, 0.2);
  },
  empty: (ctx, out) => {
    crumple(ctx, out, 14, 0.45);
    breath(ctx, out, { from: 1600, to: 300, duration: 0.4, volume: 0.35, delay: 0.25 });
  },
  eat: (ctx, out) => {
    const from = 620 + Math.random() * 80;
    tone(ctx, out, { from, to: from * 1.5, duration: 0.09, volume: 0.32 });
  },
  gameover: (ctx, out) => {
    tone(ctx, out, { from: 440, to: 330, duration: 0.18, type: 'triangle', volume: 0.3 });
    tone(ctx, out, {
      from: 330,
      to: 196,
      duration: 0.4,
      type: 'triangle',
      volume: 0.3,
      delay: 0.17,
    });
  },
};

/** Joue un son, si le réglage le permet et que le visiteur a déjà interagi avec la page. */
export function playSound(name: SoundName): void {
  if (!enabled() || !context || !master) return;
  if (context.state === 'suspended') void context.resume();
  SOUNDS[name](context, master);
}

export function initSounds(): void {
  const options = { capture: true, passive: true } as const;
  window.addEventListener('pointerdown', wake, options);
  window.addEventListener('keydown', wake, options);

  // Sons rallumés (barre de menus, Réglages) : un petit retour, pour savoir que c'est actif.
  let sound = document.documentElement.dataset.sound;
  document.addEventListener('site:preferences', () => {
    const next = document.documentElement.dataset.sound;
    if (next === 'on' && sound === 'off') playSound('toggle');
    sound = next;
  });
  document.addEventListener('site:unlocked', () => playSound('unlock'));
}
