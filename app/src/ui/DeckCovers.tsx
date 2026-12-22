import { useLiveQuery } from 'dexie-react-hooks';
import { getCards, ownedPrintingByOracle, previewImageIds } from '../data/cards';
import { coverCardId, coverChoices } from '../domain/deckCover';
import { FORMAT_LABELS, commanderIds, type Card, type Deck } from '../domain/types';
import { useBackHandler } from './backStack';
import { CardImage } from './CardImage';

/**
 * Titelbilder der Decks (PLAN.md M24): Kacheln in der Deckliste und die Auswahl im Editor.
 * Immer das ganze Kartenbild — Künstler und Copyright bleiben sichtbar (Scryfall-Bildregeln).
 */

interface Cover { name?: string; imageId?: string }

async function loadCovers(decks: readonly Deck[]): Promise<Map<number, Cover>> {
  // Karten nur dort nachschlagen, wo die App selbst wählen muss (kein Commander, nichts gewählt).
  const auto = decks.filter((d) => !commanderIds(d).length && !(d.coverId && coverChoices(d).includes(d.coverId)));
  const cards = await getCards([...new Set(auto.flatMap((d) => d.cards.map((c) => c.oracleId)))]);
  const ids = new Map(decks.map((d) => [d.id!, coverCardId(d, cards)]));
  const list = [...new Set([...ids.values()].filter((x): x is string => !!x))];
  const [names, imgs, own] = await Promise.all([getCards(list), previewImageIds(list), ownedPrintingByOracle()]);
  return new Map([...ids].map(([deckId, id]) => [deckId, id ? { name: names.get(id)?.name, imageId: own.get(id) ?? imgs.get(id) } : {}]));
}

export function DeckTiles({ decks, onOpen, onDelete }: {
  decks: Deck[]; onOpen: (id: number) => void; onDelete: (deck: Deck) => void;
}) {
  const covers = useLiveQuery(() => loadCovers(decks), [decks]);
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5 min-[1600px]:grid-cols-7">
      {decks.map((d) => {
        const cover = covers?.get(d.id!);
        const count = d.cards.reduce((s, c) => s + c.qty, 0) + commanderIds(d).length;
        return (
          <li key={d.id} className="flex flex-col bg-surface p-2 font-mono text-sm">
            <button onClick={() => onOpen(d.id!)} aria-label={`Deck ${d.name} öffnen`} className="block w-full text-left hover:text-accent">
              {cover?.imageId
                ? <CardImage scryfallId={cover.imageId} name={cover.name} size="normal" className="aspect-[488/680] w-full" />
                : <span className="flex aspect-[488/680] w-full items-center justify-center bg-bg text-xs text-muted">{covers && !count ? 'Noch leer' : ''}</span>}
              <span className="mt-2 block break-words">{d.name}</span>
            </button>
            <div className="mt-auto flex items-end gap-1 pt-1 text-xs text-muted">
              <span className="min-w-0 flex-1">{FORMAT_LABELS[d.format]} · {count} Karten</span>
              <button onClick={() => onDelete(d)} aria-label={`Deck ${d.name} löschen`} className="px-2 py-1 hover:text-danger">✕</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Auswahl des Titelbilds im Deck-Editor: eine Karte aus dem Deck oder automatisch. */
export function CoverPicker({ deck, cards, imgs, onPick, onClose }: {
  deck: Deck; cards: Map<string, Card>; imgs: Map<string, string>;
  onPick: (oracleId: string | null) => void; onClose: () => void;
}) {
  useBackHandler(true, onClose);
  const choices = coverChoices(deck);
  const chosen = deck.coverId && choices.includes(deck.coverId) ? deck.coverId : null;
  return (
    <div role="dialog" aria-label="Titelbild wählen" className="fixed inset-0 z-50 overflow-y-auto bg-bg p-4 font-mono text-text">
      <div className="mx-auto max-w-5xl">
        <div className="sticky top-0 z-10 mb-3 flex items-center gap-2 bg-bg py-2">
          <h2 className="flex-1 text-lg">Titelbild wählen</h2>
          <button onClick={() => onPick(null)} aria-pressed={!chosen}
            className={`px-3 py-1.5 text-sm ${chosen ? 'bg-surface text-muted' : 'bg-fill text-paper'}`}>Automatisch</button>
          <button onClick={onClose} className="bg-surface px-3 py-1.5 text-sm text-muted hover:text-text">Schließen</button>
        </div>
        {choices.length === 0 && <p className="text-sm text-muted">Das Deck ist noch leer — nimm zuerst Karten auf.</p>}
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
          {choices.map((id) => (
            <li key={id}>
              <button onClick={() => onPick(id)} aria-pressed={chosen === id} title={cards.get(id)?.name}
                className={`block w-full border-2 ${chosen === id ? 'border-paper' : 'border-transparent'}`}>
                <CardImage scryfallId={imgs.get(id)} name={cards.get(id)?.name} size="normal" className="aspect-[488/680] w-full" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
