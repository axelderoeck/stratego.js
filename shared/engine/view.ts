import type { Board, PieceKind, Side } from "./types.ts";

export interface PieceView {
  side: Side;
  /** null while the viewer cannot see what this piece is. */
  kind: PieceKind | null;
  revealed: boolean;
}

/**
 * The board as one player may see it: enemy pieces stay hidden until they
 * fight. Built field by field, so nothing else a stored piece carries (such
 * as whether it moved, in rooms from older versions) reaches the player.
 */
export function boardFor(board: Board, viewer: Side, revealAll = false): (PieceView | null)[] {
  return board.map((piece) => {
    if (!piece) return null;
    const visible = revealAll || piece.side === viewer || piece.revealed;
    return { side: piece.side, kind: visible ? piece.kind : null, revealed: piece.revealed };
  });
}
