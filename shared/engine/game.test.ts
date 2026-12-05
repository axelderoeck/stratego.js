import { describe, expect, it } from "vitest";
import { CLASSIC_ARMY } from "./army.ts";
import { CLASSIC } from "./board.ts";
import { legalTargets, play, resign, startGame, timeOut } from "./game.ts";
import { randomFill } from "./setup.ts";
import { at, boardWith, seeded, stateWith } from "./testing.ts";
import type { GameState } from "./types.ts";

/** Play a move that must be legal. */
function must(state: GameState, side: "a" | "b", from: string, to: string) {
  const result = play(CLASSIC, state, side, at(from), at(to));
  if ("error" in result) throw new Error(`refused: ${result.error}`);
  return result.state;
}

describe("startGame", () => {
  it("puts both armies on the board, hidden", () => {
    const setups = {
      a: randomFill(CLASSIC, "a", [], CLASSIC_ARMY, seeded(1)),
      b: randomFill(CLASSIC, "b", [], CLASSIC_ARMY, seeded(2)),
    };
    const state = startGame(CLASSIC, setups, "b");
    expect(state.board.filter(Boolean)).toHaveLength(80);
    expect(state.board.every((p) => !p || !p.revealed)).toBe(true);
    expect(state.turn).toBe("b");
    expect(state.result).toBeNull();
  });

  it("ends at once when the first player cannot move", () => {
    const setups = {
      a: [{ square: at("A1"), kind: "banner" as const }],
      b: [{ square: at("A10"), kind: "scout" as const }],
    };
    expect(startGame(CLASSIC, setups, "a").result).toEqual({ winner: "b", reason: "immobile" });
  });
});

describe("play", () => {
  it("refuses moves out of turn, of enemy pieces, or to illegal squares", () => {
    const state = stateWith(boardWith({ E2: ["a", "captain"], E9: ["b", "captain"] }));
    expect(play(CLASSIC, state, "b", at("E9"), at("E8"))).toEqual({ error: "turn" });
    expect(play(CLASSIC, state, "a", at("E9"), at("E8"))).toEqual({ error: "piece" });
    expect(play(CLASSIC, state, "a", at("E2"), at("E4"))).toEqual({ error: "target" });
    expect(play(CLASSIC, state, "a", at("A1"), at("A2"))).toEqual({ error: "piece" });
  });

  it("moves a piece and hands the turn over", () => {
    const state = must(
      stateWith(boardWith({ E2: ["a", "captain"], E9: ["b", "captain"] })),
      "a",
      "E2",
      "E3",
    );
    expect(state.board[at("E2")]).toBeNull();
    expect(state.board[at("E3")]).toEqual({ side: "a", kind: "captain", revealed: false });
    expect(state.turn).toBe("b");
    expect(state.lastMove).toEqual({
      side: "a",
      from: at("E2"),
      to: at("E3"),
      number: 1,
      battle: null,
    });
    expect(state.recent.a).toEqual([{ from: at("E2"), to: at("E3") }]);
  });

  it("reveals the winner of a fight and records the fallen", () => {
    const start = stateWith(
      boardWith({ E4: ["a", "captain"], E5: ["b", "sergeant"], A10: ["b", "major"] }),
    );
    const state = must(start, "a", "E4", "E5");
    expect(state.board[at("E4")]).toBeNull();
    expect(state.board[at("E5")]).toMatchObject({ side: "a", kind: "captain", revealed: true });
    expect(state.fallen).toEqual({ a: [], b: ["sergeant"] });
    expect(state.lastMove?.battle).toEqual({
      attacker: "captain",
      defender: "sergeant",
      outcome: "attacker",
    });
  });

  it("keeps a defender that wins in place", () => {
    const start = stateWith(
      boardWith({ E4: ["a", "scout"], E5: ["b", "mine"], A10: ["b", "major"], A1: ["a", "major"] }),
    );
    const state = must(start, "a", "E4", "E5");
    expect(state.board[at("E5")]).toMatchObject({ side: "b", kind: "mine", revealed: true });
    expect(state.fallen).toEqual({ a: ["scout"], b: [] });
  });

  it("removes both pieces in a tie", () => {
    const start = stateWith(
      boardWith({
        E4: ["a", "major"],
        E5: ["b", "major"],
        A10: ["b", "scout"],
        A1: ["a", "scout"],
      }),
    );
    const state = must(start, "a", "E4", "E5");
    expect(state.board[at("E5")]).toBeNull();
    expect(state.fallen).toEqual({ a: ["major"], b: ["major"] });
  });

  it("wins the game by taking the banner", () => {
    const start = stateWith(
      boardWith({ E4: ["a", "spy"], E5: ["b", "banner"], A10: ["b", "scout"] }),
    );
    const state = must(start, "a", "E4", "E5");
    expect(state.result).toEqual({ winner: "a", reason: "banner" });
    expect(play(CLASSIC, state, "b", at("A10"), at("A9"))).toEqual({ error: "over" });
    expect(legalTargets(CLASSIC, state, at("A10"))).toEqual([]);
  });

  it("wins when the opponent has nothing left that can move", () => {
    const start = stateWith(
      boardWith({ E4: ["a", "general"], E5: ["b", "scout"], A10: ["b", "mine"] }),
    );
    const state = must(start, "a", "E4", "E5");
    expect(state.result).toEqual({ winner: "a", reason: "immobile" });
  });

  it("is a draw when neither side can move", () => {
    const start = stateWith(
      boardWith({
        E4: ["a", "major"],
        E5: ["b", "major"],
        A10: ["b", "mine"],
        A1: ["a", "banner"],
      }),
    );
    expect(must(start, "a", "E4", "E5").result).toEqual({ winner: null, reason: "stalemate" });
  });

  it("refuses a fourth move back and forth", () => {
    let state = stateWith(boardWith({ E2: ["a", "captain"], J10: ["b", "scout"] }));
    state = must(state, "a", "E2", "E3");
    state = must(state, "b", "J10", "J9");
    state = must(state, "a", "E3", "E2");
    state = must(state, "b", "J9", "J10");
    state = must(state, "a", "E2", "E3");
    state = must(state, "b", "J10", "J9");
    expect(play(CLASSIC, state, "a", at("E3"), at("E2"))).toEqual({ error: "target" });
    expect(legalTargets(CLASSIC, state, at("E3"))).not.toContain(at("E2"));
  });
});

describe("resign", () => {
  it("gives the game to the other side", () => {
    const state = stateWith(boardWith({ E2: ["a", "captain"], E9: ["b", "captain"] }));
    expect(resign(state, "a").result).toEqual({ winner: "b", reason: "resign" });
  });

  it("does not change a finished game", () => {
    const state = {
      ...stateWith(boardWith({})),
      result: { winner: "a" as const, reason: "banner" as const },
    };
    expect(resign(state, "a")).toBe(state);
  });
});

describe("timeOut", () => {
  it("gives the game to the side that is not on the move", () => {
    const state = stateWith(boardWith({ E2: ["a", "captain"], E9: ["b", "captain"] }), "b");
    expect(timeOut(state).result).toEqual({ winner: "a", reason: "time" });
  });

  it("does not change a finished game", () => {
    const state = {
      ...stateWith(boardWith({})),
      result: { winner: "b" as const, reason: "resign" as const },
    };
    expect(timeOut(state)).toBe(state);
  });
});
