/**
 * Outil de diagnostic, chargé seulement avec `?perf` dans l'URL (dev comme production), affiché
 * en haut à gauche, sous la barre de menus.
 * Affiche les images par seconde, le mode de qualité, la taille rendue et la carte graphique
 * utilisée : « SwiftShader » ou « Basic Render Driver » = accélération matérielle désactivée.
 */
import { currentQuality } from '@/scripts/motion/quality';

const REFRESH_MS = 500;

function gpuName(): string {
  const gl = document.createElement('canvas').getContext('webgl');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name: unknown = gl && info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : null;
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return typeof name === 'string' ? name : 'inconnue (masquée par le navigateur)';
}

function createHud(): HTMLElement {
  const hud = document.createElement('pre');
  hud.setAttribute('aria-hidden', 'true');
  // Popover manuel : couche supérieure du navigateur, au-dessus de tout (écran de verrouillage,
  // fenêtres, dialogues), sans dépendre des `z-index` du site.
  hud.popover = 'manual';
  Object.assign(hud.style, {
    position: 'fixed',
    inset: 'calc(var(--menubar-height) + var(--space-xs)) auto auto var(--space-s)',
    zIndex: '1000',
    margin: '0',
    padding: 'var(--space-2xs) var(--space-xs)',
    background: 'var(--color-graphite-950)',
    color: 'var(--color-sky-300)',
    font: 'var(--text-xs) / 1.4 monospace',
    border: '1px solid var(--line)',
    pointerEvents: 'none',
  });
  return hud;
}

export function mountPerfHud(): void {
  const hud = createHud();
  const gpu = gpuName();
  let frames = 0;
  let windowStart = performance.now();

  const step = (now: number): void => {
    frames += 1;
    if (now - windowStart >= REFRESH_MS) {
      const fps = Math.round((frames * 1000) / (now - windowStart));
      const width = Math.round(window.innerWidth * window.devicePixelRatio);
      const height = Math.round(window.innerHeight * window.devicePixelRatio);
      hud.textContent = [
        `${fps} images/s`,
        `qualité : ${currentQuality()}`,
        `rendu : ${width} x ${height} px`,
        `GPU : ${gpu}`,
      ].join('\n');
      frames = 0;
      windowStart = now;
    }
    requestAnimationFrame(step);
  };

  hud.textContent = 'mesure en cours…';
  document.body.append(hud);
  hud.showPopover();
  requestAnimationFrame(step);
}
