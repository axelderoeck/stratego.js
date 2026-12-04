import type { Board, PieceKind, Side } from "./types.ts";

export interface PieceView {
  side: Side;
  /** null while the viewer cannot see what this piece is. */
  kind: PieceKind | null;
  revealed: boolean;
  moved: boolean;
}

/** The board as one player may see it: enemy pieces stay hidden until they fight. */
export function boardFor(board: Board, viewer: Side, revealAll = false): (PieceView | null)[] {
  return board.map((piece) => {
    if (!piece) return null;
    const visible = revealAll || piece.side === viewer || piece.revealed;
    return { ...piece, kind: visible ? piece.kind : null };
  });
}
