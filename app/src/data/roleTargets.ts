import { getMeta, setMeta, writeGateway } from '../db/db';
import { sanitizeTargets, type RoleTargets } from '../domain/deckCheck';

/**
 * Eigene Richtwerte für den Deck-Check (PLAN.md M24): wie viel Rampe, Kartenziehen, Removal
 * und Wipes ein Deck haben soll. Gilt für alle Decks; im Big Screen (M18) fürs Handy mit —
 * es meldet sie über den Status an alle Browser.
 */
const KEY = 'roleTargets';

export async function getRoleTargets(): Promise<RoleTargets> {
  return sanitizeTargets(await getMeta(KEY));
}

export async function saveRoleTargets(t: RoleTargets): Promise<void> {
  const clean = sanitizeTargets(t);
  await setMeta(KEY, clean); // im Browser: dessen eigene Kopie, für die sofortige Anzeige
  await writeGateway()?.('setRoleTargets', [clean]);
}

/** Big Screen im Browser: die Richtwerte des Handys übernehmen. */
export async function followRoleTargets(raw: unknown): Promise<void> {
  const next = sanitizeTargets(raw);
  if (JSON.stringify(next) !== JSON.stringify(await getRoleTargets())) await setMeta(KEY, next);
}
