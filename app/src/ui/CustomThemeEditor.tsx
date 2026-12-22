import { useState } from 'react';
import { palette, type CustomColors } from '../domain/customTheme';
import { customColors, chooseTheme } from './themes';

const SLOTS: { key: keyof CustomColors; label: string; note: string }[] = [
  { key: 'bg', label: 'Hintergrund', note: 'Wird bei Bedarf abgedunkelt.' },
  { key: 'frame', label: 'Rahmen', note: 'Auch für Titelbalken und gewählte Knöpfe.' },
  { key: 'accent', label: 'Akzent', note: 'Knöpfe und Hervorhebungen, tönt auch die Schrift.' },
];

/** Eigenes Farbschema (PLAN.md M24): drei Farben wählen, der Rest wird lesbar dazu berechnet. */
export function CustomThemeEditor({ onChange }: { onChange: () => void }) {
  const [colors, setColors] = useState<CustomColors>(customColors());
  function pick(key: keyof CustomColors, hex: string) {
    // Vom gültigen Stand ausgehen, nicht vom letzten Bild — sonst ginge bei schnellen Klicks einer verloren.
    const next = { ...customColors(), [key]: hex.toUpperCase() };
    setColors(next);
    chooseTheme('eigen', next);
    onChange();
  }
  return (
    <div className="mt-3 space-y-4 border-2 border-border p-3">
      {SLOTS.map((s) => (
        <div key={s.key} role="group" aria-label={s.label}>
          <div className="mb-1 flex items-center gap-2 font-mono text-sm">
            <span className="flex-1">{s.label}</span>
            <label className="flex items-center gap-2 text-xs text-muted">
              Freie Wahl
              <input type="color" value={colors[s.key]} onChange={(e) => pick(s.key, e.target.value)}
                className="h-7 w-10 cursor-pointer border-2 border-border bg-bg p-0" />
            </label>
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(13, minmax(0, 1fr))' }}>
            {palette(s.key).map((hex) => (
              <button key={hex} onClick={() => pick(s.key, hex)} aria-label={`${s.label} ${hex}`} aria-pressed={colors[s.key] === hex}
                className={`h-7 border-2 ${colors[s.key] === hex ? 'border-paper' : 'border-transparent'}`} style={{ background: hex }} />
            ))}
          </div>
          <div className="mt-1 text-xs text-muted">{s.note}</div>
        </div>
      ))}
      <p className="text-xs text-muted">Text, Flächen und Zwischentöne rechnet die App dazu — so bleibt alles lesbar, egal was du wählst.</p>
    </div>
  );
}
