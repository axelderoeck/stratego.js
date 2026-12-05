import { describe, expect, it } from "vitest";
import { CLASSIC, CLASSIC_ARMY, tally } from "../engine/index.ts";
import type { Army, LastMove, PieceKind, Side } from "../engine/index.ts";
import { at, seeded } from "../engine/testing.ts";
import type { GameView } from "../protocol.ts";
import { chooseMove, remember } from "./play.ts";

type Spot = [string, Side, PieceKind | null];

/** What the computer, side b, sees: these pieces, with null for a hidden one. */
function sight(spots: Spot[], army: Army = CLASSIC_ARMY): GameView {
  const board = Array(100).fill(null);
  for (const [name, side, kind] of spots) board[at(name)] = { side, kind, revealed: !!kind };
  return { you: "b", board, army, recent: [], fallen: { a: [], b: [] } } as unknown as GameView;
}

const move = (spots: Spot[], moved: string[] = [], army?: Army) =>
  chooseMove(
    CLASSIC,
    sight(spots, army),
    moved.map((name) => at(name)),
    seeded(1),
  );

const step = (from: string, to: string) => ({ from: at(from), to: at(to) });

describe("chooseMove", () => {
  it("takes a piece it beats", () => {
    const spots: Spot[] = [
      ["E5", "b", "general"],
      ["E4", "a", "captain"],
      ["A10", "b", "banner"],
      ["J1", "a", "banner"],
    ];
    expect(move(spots)).toEqual(step("E5", "E4"));
  });

  it("gets away from a piece that beats it", () => {
    const spots: Spot[] = [
      ["E5", "b", "captain"],
      ["E4", "a", "general"],
      ["A10", "b", "banner"],
      ["J1", "a", "banner"],
    ];
    const chosen = move(spots)!;
    expect(chosen.from).toBe(at("E5"));
    expect(chosen.to).not.toBe(at("E4"));
    expect(chosen.to).not.toBe(at("D4"));
  });

  it("sends its commander at a piece that moved rather than one that may be a mine", () => {
    const army = { ...tally([]), commander: 1, scout: 6, mine: 3, banner: 1 };
    const spots: Spot[] = [
      ["E5", "b", "commander"],
      ["D5", "a", null],
      ["F5", "a", null],
      ["A10", "b", "banner"],
      ["A1", "a", null],
      ["J1", "a", null],
    ];
    expect(move(spots, ["F5"], army)).toEqual(step("E5", "F5"));
  });

  it("has no move without a piece that can move", () => {
    expect(
      move([
        ["A10", "b", "banner"],
        ["J1", "a", "banner"],
      ]),
    ).toBeNull();
  });
});

describe("remember", () => {
  const lastMove = (side: Side, from: string, to: string, outcome?: string): LastMove =>
    ({
      side,
      from: at(from),
      to: at(to),
      number: 1,
      battle: outcome ? { attacker: "scout", defender: "scout", outcome } : null,
    }) as LastMove;

  it("follows the enemy pieces it saw move", () => {
    const moved = remember([], lastMove("a", "E4", "E5"), "b");
    expect(moved).toEqual([at("E5")]);
    expect(remember(moved, lastMove("a", "E5", "E6", "defender"), "b")).toEqual([]);
    expect(remember(moved, lastMove("a", "E5", "E6", "attacker"), "b")).toEqual([at("E6")]);
  });

  it("forgets the pieces it took", () => {
    const moved = [at("E5")];
    expect(remember(moved, lastMove("b", "E6", "E5", "attacker"), "b")).toEqual([]);
    expect(remember(moved, lastMove("b", "E6", "E5", "defender"), "b")).toEqual(moved);
  });
});
