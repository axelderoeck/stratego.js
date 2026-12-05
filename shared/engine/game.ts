import { fight } from "./battle.ts";
import { otherSide, squareCount } from "./board.ts";
import type { Field } from "./board.ts";
import { canMove, targets } from "./moves.ts";
import type {
  Battle,
  Board,
  GameResult,
  GameState,
  Placement,
  Side,
  Square,
  Step,
} from "./types.ts";

export type MoveError = "over" | "turn" | "piece" | "target";

/** Put both (already validated) setups on the board and start the battle. */
export function startGame(field: Field, setups: Record<Side, Placement[]>, first: Side): GameState {
  const board: Board = Array.from({ length: squareCount(field) }, () => null);
  for (const side of ["a", "b"] as const) {
    for (const { square, kind } of setups[side]) {
      board[square] = { side, kind, revealed: false, moved: false };
    }
  }
  const recent = { a: [], b: [] };
  return {
    board,
    turn: first,
    moveCount: 0,
    lastMove: null,
    recent,
    fallen: { a: [], b: [] },
    result: stuckResult(field, board, recent, first),
  };
}

/** Where the piece on `from` may go right now. */
export function legalTargets(field: Field, state: GameState, from: Square) {
  const piece = state.board[from];
  if (!piece || state.result) return [];
  return targets(field, state.board, from, state.recent[piece.side]);
}

/** Play one move (or attack) for `side`, returning the new state or why it is refused. */
export function play(
  field: Field,
  state: GameState,
  side: Side,
  from: Square,
  to: Square,
): { state: GameState } | { error: MoveError } {
  if (state.result) return { error: "over" };
  if (state.turn !== side) return { error: "turn" };
  const piece = state.board[from];
  if (!piece || piece.side !== side) return { error: "piece" };
  if (!legalTargets(field, state, from).includes(to)) return { error: "target" };

  const board = [...state.board];
  const fallen = { a: [...state.fallen.a], b: [...state.fallen.b] };
  const mover = { ...piece, moved: true };
  const defender = board[to];
  let battle: Battle | null = null;
  let result: GameResult | null = null;

  board[from] = null;
  if (!defender) {
    board[to] = mover;
  } else {
    const outcome = fight(mover.kind, defender.kind);
    battle = { attacker: mover.kind, defender: defender.kind, outcome };
    if (outcome !== "defender") fallen[defender.side].push(defender.kind);
    if (outcome !== "attacker") fallen[side].push(mover.kind);
    board[to] =
      outcome === "attacker"
        ? { ...mover, revealed: true }
        : outcome === "defender"
          ? { ...defender, revealed: true }
          : null;
    if (defender.kind === "banner") result = { winner: side, reason: "banner" };
  }

  const recent = { ...state.recent, [side]: [...state.recent[side], { from, to }].slice(-3) };
  const next = otherSide(side);
  const moveCount = state.moveCount + 1;
  return {
    state: {
      board,
      turn: next,
      moveCount,
      lastMove: { side, from, to, number: moveCount, battle },
      recent,
      fallen,
      result: result ?? stuckResult(field, board, recent, next),
    },
  };
}

/** The side gives up; the other side wins. */
export function resign(state: GameState, side: Side): GameState {
  if (state.result) return state;
  return { ...state, result: { winner: otherSide(side), reason: "resign" } };
}

/** The side to move ran out of time; the other side wins. */
export function timeOut(state: GameState): GameState {
  if (state.result) return state;
  return { ...state, result: { winner: otherSide(state.turn), reason: "time" } };
}

/** A player who cannot move on their turn loses; if neither can move it is a draw. */
function stuckResult(
  field: Field,
  board: Board,
  recent: Record<Side, Step[]>,
  toMove: Side,
): GameResult | null {
  if (canMove(field, board, toMove, recent[toMove])) return null;
  const other = otherSide(toMove);
  if (canMove(field, board, other, recent[other])) return { winner: other, reason: "immobile" };
  return { winner: null, reason: "stalemate" };
}
