import { inZone, randomFill, trayCounts } from "../engine/index.ts";
import type { Army, Field, PieceKind, Placement, Side, Square } from "../engine/index.ts";

/** A setup while the player arranges it: what is placed and what they hold. */
export interface Draft {
  side: Side;
  field: Field;
  /** The pieces to place. */
  army: Army;
  placements: Placement[];
  /** Kind chosen in the tray, placed with the next tap on an empty square. */
  picked: PieceKind | null;
  /** Placed piece chosen on the board, to move, swap or send back. */
  selected: Square | null;
}

/** Keep a picked kind while some are left in the tray. */
const stillPicked = (draft: Draft, placements: Placement[], kind: PieceKind) =>
  trayCounts(placements, draft.army)[kind] > 0 ? kind : null;

/** Choose a kind in the tray, or put it down again; kinds that ran out cannot be picked. */
export function pickKind(draft: Draft, kind: PieceKind): Draft {
  if (trayCounts(draft.placements, draft.army)[kind] === 0) return draft;
  return { ...draft, picked: draft.picked === kind ? null : kind, selected: null };
}

/** A tap on a board square: place, move, swap or select. */
export function tapSquare(draft: Draft, square: Square): Draft {
  if (!inZone(draft.field, draft.side, square)) return { ...draft, selected: null };
  const occupant = draft.placements.find((p) => p.square === square);
  const { selected, picked } = draft;

  if (selected !== null) {
    if (selected === square) return { ...draft, selected: null };
    const placements = draft.placements.map((p) => {
      if (p.square === selected) return { ...p, square };
      if (p.square === square) return { ...p, square: selected };
      return p;
    });
    return { ...draft, placements, selected: null };
  }
  if (picked) {
    if (occupant?.kind === picked) return draft;
    const placements = occupant
      ? draft.placements.map((p) => (p.square === square ? { square, kind: picked } : p))
      : [...draft.placements, { square, kind: picked }];
    return { ...draft, placements, picked: stillPicked(draft, placements, picked) };
  }
  return occupant ? { ...draft, selected: square } : draft;
}

/** Send the selected piece back to the tray. */
export const removeSelected = (draft: Draft): Draft => ({
  ...draft,
  placements: draft.placements.filter((p) => p.square !== draft.selected),
  selected: null,
});

/** Send every piece back to the tray. */
export const clearDraft = (draft: Draft): Draft => ({
  ...draft,
  placements: [],
  picked: null,
  selected: null,
});

/** Put the rest of the army on the free squares at random. */
export const fillDraft = (draft: Draft, random = Math.random): Draft => ({
  ...draft,
  placements: randomFill(draft.field, draft.side, draft.placements, draft.army, random),
  picked: null,
  selected: null,
});
