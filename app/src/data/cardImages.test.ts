import { describe, it, expect, afterEach } from 'vitest';
import { cardImageUrl, cardImageFallbackUrl, setCardImageBase } from './cardImages';

const ID = '8ee443cc-e17a-493b-9c93-1f9e141a30e4';

describe('Kartenbild-Adressen', () => {
  afterEach(() => setCardImageBase(null));

  it('WebP von Scryfall — keine der JPEG-Größen, die 2027 wegfallen', () => {
    expect(cardImageUrl(ID, 'small')).toBe(`https://cards.scryfall.io/thumb/front/8/e/${ID}.webp`);
    expect(cardImageUrl(ID)).toBe(`https://cards.scryfall.io/grid/front/8/e/${ID}.webp`);
    expect(cardImageUrl(ID, 'large', 'back')).toBe(`https://cards.scryfall.io/display/back/8/e/${ID}.webp`);
    expect(cardImageFallbackUrl(ID)).toBe(`https://cards.scryfall.io/normal/front/8/e/${ID}.jpg`);
  });

  it('im Big Screen übers Handy, gleicher Pfad', () => {
    setCardImageBase('/img');
    expect(cardImageUrl(ID)).toBe(`/img/grid/front/8/e/${ID}.webp`);
    expect(cardImageFallbackUrl(ID)).toBe(`/img/normal/front/8/e/${ID}.jpg`);
  });
});
