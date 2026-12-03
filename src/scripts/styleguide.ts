type Rgb = readonly [number, number, number];

function parseHex(value: string): Rgb | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value.trim());
  if (!match) return null;
  const [, r = '0', g = '0', b = '0'] = match;
  return [parseInt(r, 16), parseInt(g, 16), parseInt(b, 16)];
}

/** Luminance relative WCAG 2.x. */
function luminance([r, g, b]: Rgb): number {
  const linear = (channel: number): number => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

function fillSwatches(styles: CSSStyleDeclaration): void {
  const black = parseHex(styles.getPropertyValue('--color-black'));
  const content = parseHex(styles.getPropertyValue('--color-graphite-900'));
  if (!black || !content) return;

  document.querySelectorAll<HTMLElement>('[data-swatch]').forEach((swatch) => {
    const value = styles.getPropertyValue(swatch.dataset.swatch ?? '').trim();
    const color = parseHex(value);
    const hex = swatch.querySelector('[data-hex]');
    const contrast = swatch.querySelector('[data-contrast]');
    if (hex) hex.textContent = value;
    if (contrast && color) {
      const onBlack = contrastRatio(color, black).toFixed(1);
      const onContent = contrastRatio(color, content).toFixed(1);
      contrast.textContent = `Contraste : ${onBlack}:1 sur noir, ${onContent}:1 sur contenu`;
    }
  });
}

export function initStyleguide(): void {
  fillSwatches(getComputedStyle(document.documentElement));
}
