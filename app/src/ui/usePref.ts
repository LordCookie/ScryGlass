import { useCallback, useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from '../data/prefs';
import type { UiPrefs } from '../domain/prefs';

/** Wie `useState`, nur dass die App sich den Wert merkt (PLAN.md M24). */
export function usePref<K extends keyof UiPrefs>(key: K): [UiPrefs[K], (v: UiPrefs[K]) => void] {
  const value = useSyncExternalStore(subscribePrefs, () => getPref(key));
  const set = useCallback((v: UiPrefs[K]) => setPref(key, v), [key]);
  return [value, set];
}

type CardSize = UiPrefs['cardSize'];

/** Karten-Raster über die ganze Breite (Sammlung, Suche) je Kartengröße. */
export const CARD_GRID: Record<CardSize, string> = {
  klein: 'grid grid-cols-4 gap-1.5 sm:grid-cols-6 xl:grid-cols-8 min-[1600px]:grid-cols-10 min-[2000px]:grid-cols-12',
  mittel: 'grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5 min-[1600px]:grid-cols-7 min-[2000px]:grid-cols-9',
  gross: 'grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 min-[1600px]:grid-cols-5 min-[2000px]:grid-cols-6',
};

/** Dasselbe in einer schmalen Spalte (Deck-Editor). */
export const CARD_GRID_COLUMN: Record<CardSize, string> = {
  klein: 'grid grid-cols-4 gap-1.5 sm:grid-cols-6',
  mittel: 'grid grid-cols-3 gap-2 sm:grid-cols-4',
  gross: 'grid grid-cols-2 gap-3 sm:grid-cols-3',
};
