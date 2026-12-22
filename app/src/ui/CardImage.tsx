import { useState } from 'react';
import { cardImageUrl, cardImageFallbackUrl, type ImageSize } from '../data/cardImages';
import type { CardFace } from '../domain/cardFaces';

/**
 * Kartenbild vom Scryfall-CDN (PLAN.md § 12: nur verlinkt, lokal via SW gecacht).
 * `scryfallId` fehlt → neutraler Platzhalter (kein Netzwerk-Fehlerbild).
 */
export function CardImage({
  scryfallId,
  name,
  size = 'small',
  className = 'h-16 w-11',
  face = 'front',
}: {
  scryfallId?: string;
  name?: string;
  size?: ImageSize;
  className?: string;
  /** Rückseite doppelseitiger Karten. */
  face?: CardFace;
}) {
  // Welches Bild fehlte? Erst WebP, dann das JPEG, dann der Platzhalter. An die Karte gebunden,
  // damit eine andere Karte im selben Element wieder von vorn anfängt.
  const key = `${scryfallId}|${size}|${face}`;
  const [miss, setMiss] = useState<{ key: string; n: number }>({ key, n: 0 });
  const tries = miss.key === key ? miss.n : 0;
  if (!scryfallId || tries >= 2) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden rounded bg-bg text-[8px] text-muted ${className}`}
        title={name}
      >
        {name ? name.slice(0, 12) : '—'}
      </div>
    );
  }
  return (
    <img
      src={tries === 0 ? cardImageUrl(scryfallId, size, face) : cardImageFallbackUrl(scryfallId, face)}
      alt={name ?? 'Karte'}
      loading="lazy"
      onError={() => setMiss({ key, n: tries + 1 })}
      className={`rounded object-cover ${className}`}
    />
  );
}
