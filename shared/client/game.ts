import {
  armySize,
  col,
  fieldFor,
  mapOf,
  otherSide,
  row,
  squareCount,
  zoneSquares,
} from "../engine/index.ts";
import type {
  Field,
  GameResult,
  LastMove,
  PieceKind,
  PieceView,
  Placement,
  Side,
  Square,
} from "../engine/index.ts";
import { BOT_SIDE } from "../protocol.ts";
import type { GameView } from "../protocol.ts";

export type GameOutcome = "victory" | "defeat" | "draw";

/** A piece that fell in the fight of the last move, drawn until the fight is shown. */
export interface Fallen {
  side: Side;
  kind: PieceKind;
}

/** A move to animate on the board: the piece slides from `from` to `to`. */
export interface Arrival {
  from: Square;
  to: Square;
  /** Changes with every move, so the animation plays again. */
  key: number;
  /** The attacker if it fell: it slides in all the same, then fades. */
  attacker: Fallen | null;
  /** The defender if it fell: it stands on `to` until the attacker arrives. */
  defender: Fallen | null;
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
 * The last move as an animation, if it happened after `after`. In a fight the
 * pieces that fell are drawn for as long as the slide takes.
 */
export function arrivalOf(move: LastMove | null, after: number): Arrival | null {
  if (!move || move.number <= after) return null;
  const { battle, side } = move;
  const fell = (who: "attacker" | "defender", owner: Side) =>
    battle && battle.outcome !== who ? { side: owner, kind: battle[who] } : null;
  return {
    from: move.from,
    to: move.to,
    key: move.number,
    attacker: fell("attacker", side),
    defender: fell("defender", otherSide(side)),
  };
}

/** How long a piece takes to slide (ms): longer for a longer run, at most 0.6 s. */
export function slideMs({ from, to }: Pick<Arrival, "from" | "to">) {
  const squares = Math.abs(row(from) - row(to)) + Math.abs(col(from) - col(to));
  return Math.min(600, 200 + squares * 50);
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
