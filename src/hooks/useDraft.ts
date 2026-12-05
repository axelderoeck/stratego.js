import { useState } from "react";
import { clearDraft, fillDraft, pickKind, removeSelected, tapSquare } from "@shared/client/setup";
import type { Draft } from "@shared/client/setup";
import type { PieceKind, Square } from "@shared/engine";

/** A setup draft in component state, with the same actions as the game's setup store. */
export function useDraft(initial: () => Draft) {
  const [draft, setDraft] = useState(initial);
  const [actions] = useState(() => ({
    pick: (kind: PieceKind) => setDraft((current) => pickKind(current, kind)),
    tap: (square: Square) => setDraft((current) => tapSquare(current, square)),
    remove: () => setDraft(removeSelected),
    fill: () => setDraft((current) => fillDraft(current)),
    clear: () => setDraft(clearDraft),
  }));
  return [draft, actions] as const;
}
