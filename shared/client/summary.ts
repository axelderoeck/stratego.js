import { otherSide } from "../engine/index.ts";
import type { GameSummary } from "../protocol.ts";

/** Where a game stands, seen from your side. */
export type GameStatus =
  "yourMove" | "yourSetup" | "theirMove" | "theirSetup" | "waiting" | "won" | "lost" | "draw";

/** What statusOf needs: a GameSummary, or a whole GameView. */
type GameState = Pick<GameSummary, "you" | "phase" | "seats" | "turn" | "result">;

export function statusOf(game: GameState): GameStatus {
  if (game.phase === "over") {
    const winner = game.result?.winner ?? null;
    return winner === null ? "draw" : winner === game.you ? "won" : "lost";
  }
  if (game.phase === "battle") return game.turn === game.you ? "yourMove" : "theirMove";
  if (!game.seats[otherSide(game.you)].taken) return "waiting";
  return game.seats[game.you].ready ? "theirSetup" : "yourSetup";
}

/** The game waits for you to set up or move. */
export const needsYou = (game: GameState) => {
  const status = statusOf(game);
  return status === "yourMove" || status === "yourSetup";
};

/** Your opponent asked for a rematch that you did not answer yet. */
export const rematchAsked = (game: GameState) =>
  game.phase === "over" && game.seats[otherSide(game.you)].rematch && !game.seats[game.you].rematch;

const ORDER: Record<GameStatus, number> = {
  yourMove: 0,
  yourSetup: 0,
  theirMove: 1,
  theirSetup: 1,
  waiting: 2,
  won: 3,
  lost: 3,
  draw: 3,
};

/**
 * Games that wait for you first, the one that runs out soonest on top, then
 * the ones that wait for your opponent, open invites and finished games,
 * latest first.
 */
export function sortSummaries(games: readonly GameSummary[]) {
  const deadline = (game: GameSummary) => game.deadline ?? Number.MAX_SAFE_INTEGER;
  return [...games].sort(
    (x, y) =>
      ORDER[statusOf(x)] - ORDER[statusOf(y)] ||
      deadline(x) - deadline(y) ||
      y.updatedAt - x.updatedAt,
  );
}
