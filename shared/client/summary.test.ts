import { describe, expect, it } from "vitest";
import type { GameSummary } from "../protocol.ts";
import { needsYou, rematchAsked, sortSummaries, statusOf } from "./summary.ts";

const seat = { name: "", taken: true, ready: false, rematch: false };

/** A game of side a in battle, changed by `extra`. */
function game(code: string, extra: Partial<GameSummary> = {}): GameSummary {
  return {
    code,
    map: "meadow",
    you: "a",
    phase: "battle",
    seats: { a: seat, b: seat },
    turn: "a",
    days: 3,
    deadline: 1_000,
    result: null,
    updatedAt: 0,
    bot: false,
    ...extra,
  };
}

describe("statusOf", () => {
  it("says whose move it is", () => {
    expect(statusOf(game("A"))).toBe("yourMove");
    expect(statusOf(game("A", { turn: "b" }))).toBe("theirMove");
  });

  it("says who still has to set up, or that nobody joined yet", () => {
    const setup = { phase: "setup" as const, turn: null };
    expect(statusOf(game("A", setup))).toBe("yourSetup");
    const ready = { a: { ...seat, ready: true }, b: seat };
    expect(statusOf(game("A", { ...setup, seats: ready }))).toBe("theirSetup");
    const open = { a: seat, b: { ...seat, taken: false } };
    expect(statusOf(game("A", { ...setup, seats: open }))).toBe("waiting");
  });

  it("gives the result from your side", () => {
    const over = { phase: "over" as const, turn: null, deadline: null };
    expect(statusOf(game("A", { ...over, result: { winner: "a", reason: "time" } }))).toBe("won");
    expect(statusOf(game("A", { ...over, result: { winner: "b", reason: "banner" } }))).toBe(
      "lost",
    );
    expect(statusOf(game("A", { ...over, result: { winner: null, reason: "stalemate" } }))).toBe(
      "draw",
    );
  });
});

describe("needsYou and rematchAsked", () => {
  it("pick out the games that wait for you", () => {
    expect(needsYou(game("A"))).toBe(true);
    expect(needsYou(game("A", { turn: "b" }))).toBe(false);
    const over = { phase: "over", turn: null, result: { winner: "a", reason: "resign" } } as const;
    const asked = { a: seat, b: { ...seat, rematch: true } };
    expect(rematchAsked(game("A", { ...over, seats: asked }))).toBe(true);
    expect(rematchAsked(game("A", over))).toBe(false);
  });
});

describe("sortSummaries", () => {
  it("puts what waits for you first, the most urgent on top, and finished games last", () => {
    const sorted = sortSummaries([
      game("DONE", { phase: "over", turn: null, deadline: null, updatedAt: 5 }),
      game("THEIRS", { turn: "b", deadline: 100 }),
      game("LATER", { deadline: 3_000 }),
      game("OPEN", {
        phase: "setup",
        turn: null,
        deadline: null,
        seats: { a: seat, b: { ...seat, taken: false } },
      }),
      game("SOON", { deadline: 2_000 }),
      game("OLDER", { phase: "over", turn: null, deadline: null, updatedAt: 1 }),
    ]);
    expect(sorted.map((summary) => summary.code)).toEqual([
      "SOON",
      "LATER",
      "THEIRS",
      "OPEN",
      "DONE",
      "OLDER",
    ]);
  });
});
