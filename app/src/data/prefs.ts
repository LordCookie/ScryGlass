import { getMeta, setMeta } from '../db/db';
import { DEFAULT_PREFS, PREF_KEYS, sanitizePrefs, type UiPrefs } from '../domain/prefs';

/**
 * Gemerkte Ansichten (PLAN.md M24) — ein kleiner Speicher über Dexie `meta`, damit die
 * Oberfläche ohne Warten lesen kann. Geladen vor dem ersten Bild (main.tsx); dauert die
 * Datenbank länger, kommen die Werte nach, ohne inzwischen Geändertes zu überschreiben.
 */
const KEY = 'uiPrefs';

let prefs: UiPrefs = DEFAULT_PREFS;
const touched = new Set<keyof UiPrefs>();
/** Vor dem Laden nichts speichern — sonst überschrieben Standardwerte das Gemerkte. */
let loaded = false;
const listeners = new Set<() => void>();

function publish(next: UiPrefs) {
  prefs = next;
  applyFont(next.font);
  for (const l of listeners) l();
}

/** Schrift gilt für die ganze Seite (index.css: `:root[data-font='lesbar']`). */
function applyFont(font: UiPrefs['font']) {
  if (typeof document === 'undefined') return;
  if (font === 'pixel') delete document.documentElement.dataset.font;
  else document.documentElement.dataset.font = font;
}

function save() {
  if (loaded) void setMeta(KEY, prefs).catch(() => {});
}

export async function loadPrefs(): Promise<void> {
  const saved = sanitizePrefs(await getMeta(KEY));
  loaded = true;
  const keep = Object.fromEntries(PREF_KEYS.filter((k) => touched.has(k)).map((k) => [k, prefs[k]]));
  publish({ ...saved, ...keep });
  if (touched.size) save();
}

export function getPref<K extends keyof UiPrefs>(key: K): UiPrefs[K] {
  return prefs[key];
}

export function setPref<K extends keyof UiPrefs>(key: K, value: UiPrefs[K]): void {
  if (prefs[key] === value) return;
  touched.add(key);
  publish({ ...prefs, [key]: value });
  save();
}

export function subscribePrefs(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
