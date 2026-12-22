/**
 * Kartenbild-URLs (PLAN.md § 2, § 12). Werden zur LAUFZEIT aus der scryfallId
 * gebaut — nie gespeichert, nie verteilt. Der Service-Worker (vite.config.ts)
 * cached sie CacheFirst, sodass einmal gesehene Bilder offline verfügbar sind.
 */

import type { CardFace } from '../domain/cardFaces';

export type ImageSize = 'small' | 'normal' | 'large';

/**
 * Scryfall liefert seit Herbst 2026 WebP und schaltet die JPEG-Größen `small`, `large`,
 * `border_crop` und `art_crop` zum 1.1.2027 ab (nur `normal` bleibt als JPEG). Gemessen an
 * 20 Karten: `thumb` = gleiche Maße wie `small` (8 statt 13 KB), `grid` = gleiche Maße wie
 * `normal` (56 statt 101 KB).
 */
const WEBP: Record<ImageSize, string> = { small: 'thumb', normal: 'grid', large: 'display' };

/**
 * Im Big Screen kommen die Bilder vom Handy (`/img/…`, M20) — gleicher Pfad wie bei
 * Scryfall, das Handy hebt sie auf und holt fehlende selbst.
 */
let imageBase = 'https://cards.scryfall.io';
export function setCardImageBase(base: string | null): void {
  imageBase = base ?? 'https://cards.scryfall.io';
}

/** `face='back'` nur für doppelseitige Karten (domain/cardFaces.ts) — sonst 404. */
export function cardImageUrl(scryfallId: string, size: ImageSize = 'normal', face: CardFace = 'front'): string {
  return `${imageBase}/${WEBP[size]}/${face}/${scryfallId[0]}/${scryfallId[1]}/${scryfallId}.webp`;
}

/** Ersatz, falls es ein Bild (noch) nicht als WebP gibt: das eine JPEG, das bleibt. */
export function cardImageFallbackUrl(scryfallId: string, face: CardFace = 'front'): string {
  return `${imageBase}/normal/${face}/${scryfallId[0]}/${scryfallId[1]}/${scryfallId}.jpg`;
}
