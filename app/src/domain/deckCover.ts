/**
 * Titelbild eines Decks (PLAN.md M24): eine Karte aus dem Deck. Gewählt oder von selbst —
 * der Commander, sonst die prägendste Karte. Gezeigt wird immer das GANZE Kartenbild:
 * Scryfall erlaubt den Artwork-Ausschnitt nur mit Nennung von Künstler und Copyright, und
 * die stehen auf der ganzen Karte schon drauf. Rein und testbar.
 */
import { isLand } from './deckStats';
import { commanderIds, type Card, type Deck } from './types';

/** Alle Karten, die als Titelbild in Frage kommen (Commander zuerst). */
export function coverChoices(deck: Pick<Deck, 'cards' | 'sideboard' | 'commanderId' | 'partnerId'>): string[] {
  return [...new Set([...commanderIds(deck), ...deck.cards.map((c) => c.oracleId), ...deck.sideboard.map((c) => c.oracleId)])];
}

/**
 * Die Karte fürs Titelbild. Ist die gewählte nicht mehr im Deck, gilt wieder die
 * automatische Wahl: Commander → Nichtland mit den meisten Kopien, dann dem höchsten
 * Manawert (die Karte, um die es im Deck meist geht) → irgendeine.
 */
export function coverCardId(
  deck: Pick<Deck, 'cards' | 'sideboard' | 'commanderId' | 'partnerId' | 'coverId'>,
  cards: ReadonlyMap<string, Card>,
): string | undefined {
  const choices = coverChoices(deck);
  if (deck.coverId && choices.includes(deck.coverId)) return deck.coverId;
  const lead = commanderIds(deck)[0];
  if (lead) return lead;
  const best = deck.cards
    .map((e) => ({ e, card: cards.get(e.oracleId) }))
    .filter((x): x is { e: { oracleId: string; qty: number }; card: Card } => !!x.card && !isLand(x.card))
    .sort((a, b) => b.e.qty - a.e.qty || b.card.cmc - a.card.cmc || a.card.name.localeCompare(b.card.name))[0];
  return best?.e.oracleId ?? choices[0];
}
