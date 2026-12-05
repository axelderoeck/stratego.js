import { CLASSIC, COLS, squareCount } from "./board.ts";
import type { Field } from "./board.ts";
import type { Board, GameState, PieceKind, Side, Square } from "./types.ts";

/** A square from its map name: "A1" is side a's back-left corner. */
export function at(name: string, field: Field = CLASSIC): Square {
  const x = name.toUpperCase().charCodeAt(0) - 65;
  return (field.rows - Number(name.slice(1))) * COLS + x;
}

/** A board holding only the given pieces, e.g. { A1: ["a", "scout"] }. */
export function boardWith(
  pieces: Record<string, [Side, PieceKind]>,
  field: Field = CLASSIC,
): Board {
  const board: Board = Array.from({ length: squareCount(field) }, () => null);
  for (const [name, [side, kind]] of Object.entries(pieces)) {
    board[at(name, field)] = { side, kind, revealed: false, moved: false };
  }
  return board;
}

/** A battle in progress on the given board. */
export function stateWith(board: Board, turn: Side = "a"): GameState {
  return {
    board,
    turn,
    moveCount: 0,
    lastMove: null,
    recent: { a: [], b: [] },
    fallen: { a: [], b: [] },
    result: null,
  };
}

/** Repeatable random numbers for tests (mulberry32). */
export function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
