import { describe, it, expect } from 'vitest';
import { coverCardId, coverChoices } from './deckCover';
import type { Card } from './types';

const card = (oracleId: string, cmc: number, typeLine = 'Creature'): [string, Card] => [oracleId, {
  oracleId, name: oracleId, normName: oracleId, manaCost: '', cmc, colors: [], colorIdentity: [],
  typeLine, oracleText: '', layout: 'normal', legalities: 0, maxCopies: 4,
}];
const cards = new Map([card('bolt', 1), card('dragon', 6), card('elf', 1), card('forest', 0, 'Basic Land — Forest'), card('cmd', 4)]);
const deck = { cards: [{ oracleId: 'forest', qty: 20 }, { oracleId: 'bolt', qty: 4 }, { oracleId: 'dragon', qty: 4 }, { oracleId: 'elf', qty: 2 }], sideboard: [] };

describe('Deck-Titelbild', () => {
  it('von selbst: Commander, sonst die prägendste Karte, nie ein Land, wenn es anders geht', () => {
    expect(coverCardId({ ...deck, commanderId: 'cmd' }, cards)).toBe('cmd');
    expect(coverCardId(deck, cards)).toBe('dragon');
    expect(coverCardId({ cards: [{ oracleId: 'forest', qty: 1 }], sideboard: [] }, cards)).toBe('forest');
    expect(coverCardId({ cards: [], sideboard: [] }, cards)).toBeUndefined();
  });

  it('gewählt gilt, solange die Karte im Deck ist', () => {
    expect(coverCardId({ ...deck, commanderId: 'cmd', coverId: 'elf' }, cards)).toBe('elf');
    expect(coverCardId({ ...deck, commanderId: 'cmd', coverId: 'weg' }, cards)).toBe('cmd');
    expect(coverChoices({ ...deck, commanderId: 'cmd', sideboard: [{ oracleId: 'bolt', qty: 1 }] })).toEqual(['cmd', 'forest', 'bolt', 'dragon', 'elf']);
  });
});
