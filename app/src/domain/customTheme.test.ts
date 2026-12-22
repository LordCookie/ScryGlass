import { describe, it, expect } from 'vitest';
import { contrast, customSwatches, deriveTheme, DEFAULT_CUSTOM, hexToRgb, isCustomColors, luminance, palette, rgbToHex, type CustomColors } from './customTheme';

/** Die Zusagen, die für jedes Farbschema gelten müssen. */
function check(c: CustomColors) {
  const t = deriveTheme(c);
  const info = JSON.stringify(c);
  expect(luminance(t.bg), `Grund dunkel ${info}`).toBeLessThanOrEqual(0.033);
  for (const s of ['bg', 'surface', 'elevated'] as const) {
    expect(contrast(t.text, t[s]), `Text/${s} ${info}`).toBeGreaterThanOrEqual(6.9);
    expect(contrast(t.accent, t[s]), `Akzent/${s} ${info}`).toBeGreaterThanOrEqual(4.4);
  }
  expect(contrast(t.muted, t.surface), `gedämpft ${info}`).toBeGreaterThanOrEqual(4.4);
  for (const s of ['fill', 'titlebar', 'pressed'] as const) {
    expect(contrast(t.paper, t[s]), `Weiß/${s} ${info}`).toBeGreaterThanOrEqual(4.4);
  }
  expect(contrast(t['on-accent'], t.accent), `Knopf ${info}`).toBeGreaterThanOrEqual(5.9);
  expect(contrast(t.fill, t.bg), `Rahmen sichtbar ${info}`).toBeGreaterThanOrEqual(1.9);
  expect(rgbToHex(t.surface)).not.toBe(rgbToHex(t.bg));
}

describe('Eigenes Farbschema', () => {
  it('bleibt lesbar, egal was man wählt', () => {
    check(DEFAULT_CUSTOM);
    // Gemeine Fälle: alles gleich, alles weiß, alles schwarz, vertauschte Helligkeiten.
    for (const x of ['#FFFFFF', '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#808080']) {
      check({ bg: x, frame: x, accent: x });
    }
    check({ bg: '#FFFF00', frame: '#000000', accent: '#000000' });
    // Dazu 2.000 zufällige Kombinationen (fester Startwert).
    let s = 42;
    const hex = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return `#${(s >>> 8).toString(16).padStart(6, '0')}`;
    };
    for (let i = 0; i < 2000; i++) check({ bg: hex(), frame: hex(), accent: hex() });
  });

  it('lässt passende Farben, wie sie sind', () => {
    const t = deriveTheme({ bg: '#0A1628', frame: '#246C9E', accent: '#3FD0E0' });
    expect([t.bg, t.fill, t.accent].map(rgbToHex)).toEqual(['#0A1628', '#246C9E', '#3FD0E0']);
    expect(customSwatches(DEFAULT_CUSTOM)).toHaveLength(4);
  });

  it('prüft Eingaben und bietet gültige Farben an', () => {
    expect(isCustomColors({ bg: '#123456', frame: '#abcdef', accent: '#000000' })).toBe(true);
    expect(isCustomColors({ bg: 'red', frame: '#abcdef', accent: '#000000' })).toBe(false);
    expect(isCustomColors(null)).toBe(false);
    expect(hexToRgb('#0A1628')).toEqual([10, 22, 40]);
    for (const slot of ['bg', 'frame', 'accent'] as const) {
      const p = palette(slot);
      expect(p).toHaveLength(26);
      expect(new Set(p).size).toBe(26);
      expect(p.every((h) => /^#[0-9A-F]{6}$/.test(h))).toBe(true);
    }
  });
});
