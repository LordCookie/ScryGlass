import { getMeta, setMeta, writeGateway } from '../db/db';
import { DEFAULT_CUSTOM, THEME_TOKENS, deriveTheme, isCustomColors, rgbToHex, type CustomColors } from '../domain/customTheme';

/**
 * Farbschemata (Mehr → Einstellungen). Die Farben selbst stehen als Token-Sätze in
 * index.css (`:root[data-theme=…]`); hier nur Auswahl, Anwenden und Merken (Dexie).
 * Ausnahme: das eigene Schema (M24) — seine Farben rechnet domain/customTheme aus.
 */

export type ThemeKey = 'violett' | 'abendrot' | 'gold' | 'halloween' | 'gameboy' | 'tiefsee' | 'eigen';

export interface ThemeInfo {
  key: ThemeKey;
  name: string;
  /** Vorschau-Farben: Hintergrund, Rahmen, Akzent, Hell */
  swatches: string[];
  /** Hintergrund für <meta name="theme-color"> */
  bg: string;
}

export const THEMES: readonly ThemeInfo[] = [
  { key: 'violett', name: 'Violett', swatches: ['#250E47', '#792DEB', '#D0B0FF', '#F2E9FF'], bg: '#250E47' },
  { key: 'abendrot', name: 'Abendrot', swatches: ['#2A0F22', '#B55690', '#EF7627', '#FFFFFF'], bg: '#2A0F22' },
  { key: 'gold', name: 'Schwarz-Gold', swatches: ['#0A0A0A', '#8C6D1A', '#D4AF37', '#FFFFFF'], bg: '#0A0A0A' },
  // Saison-Schema: Kürbis-Orange auf Schwarz, Hexen-Lila in den Titelbalken.
  { key: 'halloween', name: 'Halloween', swatches: ['#0D0A0B', '#4B1D5C', '#FF7518', '#FFE8CC'], bg: '#0D0A0B' },
  // M23: das Grün des ersten Game Boy (vier Stufen) und ein tiefes Nachtblau mit Cyan.
  { key: 'gameboy', name: 'Game Boy', swatches: ['#0F380F', '#306230', '#8BAC0F', '#9BBC0F'], bg: '#0F380F' },
  { key: 'tiefsee', name: 'Tiefsee', swatches: ['#0A1628', '#246C9E', '#3FD0E0', '#CFE8F7'], bg: '#0A1628' },
];

const THEME_KEY = 'theme';
const CUSTOM_KEY = 'customTheme';

/** Die drei Farben des eigenen Schemas — bleiben gemerkt, auch wenn ein festes gewählt ist. */
let custom: CustomColors = DEFAULT_CUSTOM;

export function customColors(): CustomColors {
  return custom;
}

function isTheme(v: unknown): v is ThemeKey {
  return v === 'eigen' || THEMES.some((t) => t.key === v);
}

/** Schema auf die Seite anwenden (Violett = Standard ohne Attribut). */
export function applyTheme(key: ThemeKey): void {
  if (typeof document === 'undefined') return; // Big-Screen-Simulator (Node)
  const root = document.documentElement;
  if (key === 'violett') delete root.dataset.theme;
  else root.dataset.theme = key;
  const own = key === 'eigen' ? deriveTheme(custom) : null;
  for (const t of THEME_TOKENS) {
    if (own) root.style.setProperty(`--c-${t}`, own[t].join(' '));
    else root.style.removeProperty(`--c-${t}`);
  }
  const bg = own ? rgbToHex(own.bg) : THEMES.find((t) => t.key === key)?.bg;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg ?? '#250E47');
}

export function currentTheme(): ThemeKey {
  if (typeof document === 'undefined') return 'violett';
  const t = document.documentElement.dataset.theme;
  return isTheme(t) ? t : 'violett';
}

let userChose = false;

/** Gespeichertes Schema laden und anwenden (beim Start, vor dem ersten Bild).
 *  Kam die Nutzerwahl schneller, gewinnt sie. */
export async function restoreTheme(): Promise<void> {
  const [v, colors] = await Promise.all([getMeta<string>(THEME_KEY), getMeta(CUSTOM_KEY)]);
  if (userChose) return;
  if (isCustomColors(colors)) custom = colors;
  if (isTheme(v)) applyTheme(v);
}

/** Wartet noch eine eigene Wahl aufs Speichern? */
let pending: ReturnType<typeof setTimeout> | undefined;

/** Schema wählen: sofort anwenden und merken. Im Big Screen (M18) gilt es fürs Handy —
 *  das Handy übernimmt es und meldet es an alle Browser zurück. Eigene Farben (M24) kommen
 *  beim Ziehen im Farbwähler sehr schnell nacheinander: gespeichert wird erst nach einer Pause. */
export function chooseTheme(key: ThemeKey, colors?: CustomColors): void {
  userChose = true;
  if (colors) custom = colors;
  applyTheme(key);
  clearTimeout(pending);
  pending = undefined;
  if (!colors) return save(key);
  pending = setTimeout(() => {
    pending = undefined;
    save(key, colors);
  }, 300);
}

function save(key: ThemeKey, colors?: CustomColors) {
  const gw = writeGateway();
  if (gw) void gw('setTheme', colors ? [key, colors] : [key]).catch(() => {});
  else void saveTheme(key, colors);
}

/** Merken (Handy bzw. Browser für den nächsten Start) — Farben zuerst, dann das Schema. */
export async function saveTheme(key: ThemeKey, colors?: CustomColors): Promise<void> {
  if (colors) await setMeta(CUSTOM_KEY, colors);
  await setMeta(THEME_KEY, key);
}

/** Big Screen im Browser: das Schema des Handys übernehmen (und für den nächsten Start merken). */
export function followTheme(key: string | undefined, colors?: unknown): void {
  if (!isTheme(key) || pending) return; // eigene Wahl ist gerade neuer
  const fresh = isCustomColors(colors) && JSON.stringify(colors) !== JSON.stringify(custom) ? colors : undefined;
  if (key === currentTheme() && !fresh) return;
  if (fresh) custom = fresh;
  applyTheme(key);
  void saveTheme(key, fresh);
}

export function isThemeKey(v: unknown): v is ThemeKey {
  return isTheme(v);
}
