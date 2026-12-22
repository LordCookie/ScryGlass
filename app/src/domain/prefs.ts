/**
 * Merkt sich, wie man die App benutzt (PLAN.md M24): Ansichten, Kartengröße, Schrift.
 * Hier nur Form, Standardwerte und das Prüfen gespeicherter Werte — rein und testbar;
 * gespeichert wird in data/prefs.ts, je Gerät (Big Screen: je Browser).
 */

export interface UiPrefs {
  /** Reiter unter Sammlung */
  collKind: 'cards' | 'tokens' | 'precons' | 'binder';
  collSort: 'name' | 'cmc' | 'qty' | 'value' | 'rank';
  /** Raster oder Liste — die Statistik (Σ) merkt sich die App nicht als Startansicht */
  collView: 'grid' | 'list';
  binderMode: 'sammlung' | 'set';
  binderSort: 'set' | 'farbe' | 'name';
  searchSort: 'treffer' | 'beliebtheit';
  deckView: 'list' | 'grid';
  deckTab: 'liste' | 'stats' | 'check' | 'vorschlaege' | 'fehlt' | 'text' | 'verlauf';
  cardSize: 'klein' | 'mittel' | 'gross';
  font: 'pixel' | 'lesbar';
}

/** Erlaubte Werte; der erste ist der Standard. */
const OPTIONS: { [K in keyof UiPrefs]: readonly UiPrefs[K][] } = {
  collKind: ['cards', 'tokens', 'precons', 'binder'],
  collSort: ['name', 'cmc', 'qty', 'value', 'rank'],
  collView: ['grid', 'list'],
  binderMode: ['sammlung', 'set'],
  binderSort: ['set', 'farbe', 'name'],
  searchSort: ['treffer', 'beliebtheit'],
  deckView: ['list', 'grid'],
  deckTab: ['liste', 'stats', 'check', 'vorschlaege', 'fehlt', 'text', 'verlauf'],
  cardSize: ['mittel', 'klein', 'gross'],
  font: ['pixel', 'lesbar'],
};

export const PREF_KEYS = Object.keys(OPTIONS) as (keyof UiPrefs)[];

export function isPrefValue<K extends keyof UiPrefs>(key: K, v: unknown): v is UiPrefs[K] {
  return (OPTIONS[key] as readonly unknown[]).includes(v);
}

/** Gespeichertes prüfen: Unbekanntes (ältere/neuere Version) fällt auf den Standard zurück. */
export function sanitizePrefs(raw: unknown): UiPrefs {
  const o = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  return Object.fromEntries(
    PREF_KEYS.map((k) => [k, isPrefValue(k, o[k]) ? o[k] : OPTIONS[k][0]]),
  ) as unknown as UiPrefs;
}

export const DEFAULT_PREFS: UiPrefs = sanitizePrefs(null);
