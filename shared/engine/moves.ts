import { isMobile } from "./army.ts";
import { col, isBlocked, isOnField, row, toSquare } from "./board.ts";
import type { Field } from "./board.ts";
import type { PieceKind, Side, Square, Step } from "./types.ts";

/** A board as anyone sees it: the kind is null for a piece the viewer cannot see. */
export type BoardLike = readonly ({ side: Side; kind: PieceKind | null } | null)[];

const DIRECTIONS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;

/**
 * The squares the piece on `from` may move to or attack. Scouts run any
 * distance over empty squares; every other mobile piece takes one step.
 * `recent` holds the mover's own last moves, for the back-and-forth rule.
 */
export function targets(
  field: Field,
  board: BoardLike,
  from: Square,
  recent: readonly Step[] = [],
): Square[] {
  const piece = board[from];
  if (!piece?.kind || !isMobile(piece.kind)) return [];
  const result: Square[] = [];
  for (const [dx, dy] of DIRECTIONS) {
    let x = col(from) + dx;
    let y = row(from) + dy;
    while (isOnField(field, x, y) && !isBlocked(field, toSquare(x, y))) {
      const square = toSquare(x, y);
      const other = board[square];
      if (other) {
        if (other.side !== piece.side) result.push(square);
        break;
      }
      result.push(square);
      if (piece.kind !== "scout") break;
      x += dx;
      y += dy;
    }
  }
  return result.filter((to) => !isRepetition(recent, from, to));
}

/**
 * A piece may not go back and forth between the same two squares on more than
 * three turns in a row: after A-B, B-A, A-B the move B-A is refused.
 */
export function isRepetition(recent: readonly Step[], from: Square, to: Square) {
  if (recent.length < 3) return false;
  const [first, second, third] = recent.slice(-3);
  const back = (step: Step) => step.from === to && step.to === from;
  const forth = (step: Step) => step.from === from && step.to === to;
  return back(first) && forth(second) && back(third);
}

/** Whether the side has at least one legal move. */
export function canMove(field: Field, board: BoardLike, side: Side, recent: readonly Step[]) {
  return board.some(
    (piece, square) => piece?.side === side && targets(field, board, square, recent).length,
  );
}
