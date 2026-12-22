import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { db, setMeta, getMeta } from '../db/db';
import { DEFAULT_PREFS, sanitizePrefs } from '../domain/prefs';

describe('Gemerkte Ansichten', () => {
  beforeEach(async () => {
    vi.resetModules();
    await db.meta.clear();
  });

  it('Standard ist das bisherige Verhalten; Unbekanntes fällt darauf zurück', () => {
    expect(DEFAULT_PREFS).toMatchObject({ collKind: 'cards', collSort: 'name', collView: 'grid', deckView: 'list', cardSize: 'mittel', font: 'pixel' });
    expect(sanitizePrefs({ collSort: 'value', collView: 'stats', cardSize: 7, fremd: 1 })).toEqual({ ...DEFAULT_PREFS, collSort: 'value' });
    expect(sanitizePrefs('kaputt')).toEqual(DEFAULT_PREFS);
  });

  it('merkt Änderungen und meldet sie', async () => {
    const p = await import('./prefs');
    await p.loadPrefs();
    const seen = vi.fn();
    p.subscribePrefs(seen);
    p.setPref('collSort', 'rank');
    p.setPref('collSort', 'rank'); // gleich → keine zweite Meldung
    expect(seen).toHaveBeenCalledTimes(1);
    await vi.waitFor(async () => expect(await getMeta('uiPrefs')).toMatchObject({ collSort: 'rank' }));
  });

  it('spätes Laden überschreibt nicht, was inzwischen gewählt wurde', async () => {
    await setMeta('uiPrefs', { ...DEFAULT_PREFS, collSort: 'cmc', cardSize: 'gross' });
    const p = await import('./prefs');
    p.setPref('collSort', 'qty'); // vor dem Laden: darf das Gemerkte nicht überschreiben
    await new Promise((r) => setTimeout(r, 20));
    expect(await getMeta('uiPrefs')).toMatchObject({ collSort: 'cmc', cardSize: 'gross' });
    await p.loadPrefs();
    expect(p.getPref('collSort')).toBe('qty');
    expect(p.getPref('cardSize')).toBe('gross');
    await vi.waitFor(async () => expect(await getMeta('uiPrefs')).toMatchObject({ collSort: 'qty', cardSize: 'gross' }));
  });
});
