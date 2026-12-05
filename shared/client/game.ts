import { armySize, fieldFor, mapOf, otherSide, squareCount, zoneSquares } from "../engine/index.ts";
import type {
  Field,
  GameResult,
  LastMove,
  PieceView,
  Placement,
  Side,
  Square,
} from "../engine/index.ts";
import { BOT_SIDE } from "../protocol.ts";
import type { GameView } from "../protocol.ts";

export type GameOutcome = "victory" | "defeat" | "draw";

/** A move to animate on the board. */
export interface Arrival {
  from: Square;
  to: Square;
  /** Changes with every move, so the animation plays again. */
  key: number;
}

/** Whether the computer plays this seat. */
export const isComputer = (view: GameView, side: Side) => view.bot && side === BOT_SIDE;

export function outcomeOf(view: GameView): GameOutcome | null {
  if (!view.result) return null;
  if (view.result.winner === null) return "draw";
  return view.result.winner === view.you ? "victory" : "defeat";
}

/** The translation key that explains how the game ended. */
export function reasonKey({ winner, reason }: GameResult, you: Side) {
  if (winner === null || reason === "stalemate") return "game.over.reason.stalemate";
  return `game.over.reason.${reason}.${winner === you ? "won" : "lost"}`;
}

/** How a fight went for you. */
export function duelResult(move: LastMove, you: Side): "win" | "loss" | "both" | null {
  if (!move.battle) return null;
  if (move.battle.outcome === "both") return "both";
  const winner = move.battle.outcome === "attacker" ? move.side : otherSide(move.side);
  return winner === you ? "win" : "loss";
}

/**
 * The last move as an animation, if it happened after `after` and the moving
 * piece still stands on its new square.
 */
export function arrivalOf(move: LastMove | null, after: number): Arrival | null {
  if (!move || move.number <= after) return null;
  if (move.battle && move.battle.outcome !== "attacker") return null;
  return { from: move.from, to: move.to, key: move.number };
}

export const piecesLeft = (view: GameView, side: Side) =>
  armySize(view.army) - view.fallen[side].length;

/** The field of the game: the map's, with setup zones deep enough for its army. */
export const gameField = (view: GameView) => fieldFor(mapOf(view.map).field, view.army);

/** The board while setting up: your own pieces, and fog over the enemy zone once they are ready. */
export function setupBoard(field: Field, you: Side, placements: Placement[], enemyReady: boolean) {
  const board: (PieceView | null)[] = Array(squareCount(field)).fill(null);
  for (const { square, kind } of placements) {
    board[square] = { side: you, kind, revealed: false };
  }
  if (enemyReady) {
    const enemy = otherSide(you);
    for (const square of zoneSquares(field, enemy)) {
      board[square] = { side: enemy, kind: null, revealed: false };
    }
  }
  return board;
}
