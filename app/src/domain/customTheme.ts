/**
 * Eigenes Farbschema (PLAN.md M24): Der Nutzer wählt drei Farben — Hintergrund, Rahmen,
 * Akzent —, den Rest rechnen wir aus. Alles bleibt lesbar, egal was gewählt wird: Helligkeit
 * wird so lange verschoben, bis der Kontrast reicht; der Farbton bleibt. Die App ist
 * „dark only" (DESIGN § 2), der Hintergrund wird deshalb immer dunkel. Rein und testbar.
 */

export interface CustomColors {
  bg: string;
  frame: string;
  accent: string;
}

type RGB = [number, number, number];
type HSL = [number, number, number];

/** Token-Namen aus index.css (`--c-…`), Werte als „r g b". */
export const THEME_TOKENS = [
  'bg', 'surface', 'elevated', 'titlebar', 'pressed', 'fill', 'text', 'paper', 'muted', 'accent', 'on-accent',
] as const;
export type ThemeTokens = Record<(typeof THEME_TOKENS)[number], RGB>;

export const DEFAULT_CUSTOM: CustomColors = { bg: '#1A1030', frame: '#C2410C', accent: '#FACC15' };

const HEX = /^#[0-9a-f]{6}$/i;

export function isHex(v: unknown): v is string {
  return typeof v === 'string' && HEX.test(v);
}

export function isCustomColors(v: unknown): v is CustomColors {
  const o = v as Partial<CustomColors> | null;
  return typeof o === 'object' && o !== null && isHex(o.bg) && isHex(o.frame) && isHex(o.accent);
}

export function hexToRgb(hex: string): RGB {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
}

export function rgbToHex(c: RGB): string {
  return `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}

function toHsl([r, g, b]: RGB): HSL {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return [h * 60, s, l];
}

export function hslToRgb([h, s, l]: HSL): RGB {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map((v) => Math.round((v + m) * 255)) as RGB;
}

/** Relative Leuchtdichte und Kontrast nach WCAG. */
export function luminance(c: RGB): number {
  const [r, g, b] = c.map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: RGB, b: RGB): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Helligkeit in kleinen Schritten verschieben, bis `ok` gilt (Farbton bleibt). */
function shift(c: RGB, dir: 1 | -1, ok: (c: RGB) => boolean): RGB {
  const [h, s, start] = toHsl(c);
  let cur = c;
  // Höchstens einmal über die ganze Skala; ganz am Ende steht Schwarz bzw. Weiß.
  for (let i = 1; i <= 100 && !ok(cur); i++) {
    cur = hslToRgb([h, s, Math.min(1, Math.max(0, start + dir * i * 0.01))]);
  }
  return cur;
}

const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;

/** Dunkler als das wird kein Hintergrund verlangt — etwa das dunkelste Game-Boy-Grün. */
const MAX_BG_LUMINANCE = 0.032;
const WHITE: RGB = [255, 255, 255];

export function deriveTheme(c: CustomColors): ThemeTokens {
  const bg = shift(hexToRgb(c.bg), -1, (x) => luminance(x) <= MAX_BG_LUMINANCE);
  const [bh, bs, bl] = toHsl(bg);
  const surface = hslToRgb([bh, bs * 0.9, Math.min(0.24, bl + 0.05)]);
  const elevated = hslToRgb([bh, bs * 0.85, Math.min(0.28, bl + 0.09)]);
  // Rahmen: weiße Schrift muss darauf lesbar sein, und man muss ihn auf dem Grund sehen.
  const dark = shift(hexToRgb(c.frame), -1, (x) => contrast(WHITE, x) >= 4.5);
  const fill = shift(dark, 1, (x) => contrast(x, bg) >= 2 || contrast(WHITE, x) <= 4.6);
  const accent = shift(hexToRgb(c.accent), 1, (x) => contrast(x, bg) >= 6 && contrast(x, elevated) >= 4.5);
  const [ah] = toHsl(accent);
  const [fh, fs] = toHsl(fill);
  const text = shift(hslToRgb([ah, 0.35, 0.86]), 1, (x) => contrast(x, elevated) >= 7);
  const muted = shift(hslToRgb([fh, Math.min(fs, 0.3), 0.55]), 1, (x) => contrast(x, surface) >= 4.5);
  return {
    bg, surface, elevated,
    titlebar: mix(bg, fill, 0.55),
    pressed: mix(fill, bg, 0.25),
    fill, text, paper: WHITE, muted, accent,
    'on-accent': bg,
  };
}

/** Vorschau wie bei den festen Schemata: Hintergrund, Rahmen, Akzent, Text. */
export function customSwatches(c: CustomColors): string[] {
  const t = deriveTheme(c);
  return [t.bg, t.fill, t.accent, t.text].map(rgbToHex);
}

/** Farbtafel zum Antippen: 12 Farbtöne plus Grau, je Zweck in passender Helligkeit. */
export function palette(slot: keyof CustomColors): string[] {
  const hues = Array.from({ length: 12 }, (_, i) => i * 30);
  const rows: [number, number][] = slot === 'bg' ? [[0.55, 0.08], [0.6, 0.13]]
    : slot === 'frame' ? [[0.7, 0.32], [0.55, 0.45]]
    : [[0.85, 0.55], [0.8, 0.72]];
  const grey = slot === 'bg' ? [0.04, 0.1] : slot === 'frame' ? [0.3, 0.45] : [0.7, 0.92];
  return rows.flatMap(([s, l], r) => [...hues.map((h) => rgbToHex(hslToRgb([h, s, l]))), rgbToHex(hslToRgb([0, 0, grey[r]]))]);
}
