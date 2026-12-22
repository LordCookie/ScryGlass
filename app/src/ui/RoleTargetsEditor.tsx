import { useState } from 'react';
import { ROLE_LABELS, ROLE_TARGETS, type Role, type RoleTargets } from '../domain/deckCheck';
import { saveRoleTargets } from '../data/roleTargets';

/** „Richtwerte anpassen" im Deck-Check (PLAN.md M24) — gilt für alle Decks und die Vorschläge. */
export function RoleTargetsEditor({ targets }: { targets: RoleTargets }) {
  const [open, setOpen] = useState(false);
  // Entwurf, damit schnelles Tippen nicht auf den gespeicherten Stand warten muss.
  const [draft, setDraft] = useState<RoleTargets | null>(null);
  const cur = draft ?? targets;
  function set(next: RoleTargets) {
    setDraft(next);
    void saveRoleTargets(next).catch((e: Error) => alert(e.message));
  }
  const own = (Object.keys(ROLE_TARGETS) as Role[]).some((r) => cur[r] !== ROLE_TARGETS[r]);
  return (
    <div className="mt-3">
      <button onClick={() => { setOpen(!open); setDraft(null); }} aria-expanded={open}
        className="bg-bg px-2 py-1 text-muted hover:text-text">Richtwerte anpassen {open ? '▴' : '▾'}</button>
      {open && (
        <div className="mt-2 space-y-2 border-2 border-border p-2">
          {(Object.keys(ROLE_TARGETS) as Role[]).map((r) => (
            <div key={r} className="flex items-center gap-2" role="group" aria-label={`Richtwert ${ROLE_LABELS[r]}`}>
              <span className="flex-1 text-text">{ROLE_LABELS[r]}</span>
              <button onClick={() => set({ ...cur, [r]: Math.max(0, cur[r] - 1) })} disabled={cur[r] <= 0}
                aria-label={`${ROLE_LABELS[r]} weniger`} className="h-8 w-8 bg-bg text-sm text-text disabled:opacity-40">−</button>
              <span className="w-6 text-center text-sm text-paper">{cur[r]}</span>
              <button onClick={() => set({ ...cur, [r]: Math.min(40, cur[r] + 1) })} disabled={cur[r] >= 40}
                aria-label={`${ROLE_LABELS[r]} mehr`} className="h-8 w-8 bg-bg text-sm text-text disabled:opacity-40">+</button>
            </div>
          ))}
          <div className="flex items-center gap-2 text-muted">
            <span className="flex-1">Gilt für alle Commander-Decks und die Vorschläge.</span>
            {own && <button onClick={() => set({ ...ROLE_TARGETS })} className="shrink-0 bg-bg px-2 py-1 hover:text-text">Standard</button>}
          </div>
        </div>
      )}
    </div>
  );
}
