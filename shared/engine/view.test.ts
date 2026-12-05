import { describe, expect, it } from "vitest";
import { at, boardWith } from "./testing.ts";
import { boardFor } from "./view.ts";

describe("boardFor", () => {
  const board = boardWith({ A1: ["a", "spy"], A10: ["b", "commander"], B10: ["b", "scout"] });
  board[at("B10")] = { ...board[at("B10")]!, revealed: true };

  it("hides enemy pieces that have not fought", () => {
    const view = boardFor(board, "a");
    expect(view[at("A1")]?.kind).toBe("spy");
    expect(view[at("A10")]).toEqual({ side: "b", kind: null, revealed: false });
    expect(view[at("B10")]?.kind).toBe("scout");
  });

  it("hides the other side from player b too", () => {
    expect(boardFor(board, "b")[at("A1")]?.kind).toBeNull();
  });

  it("never tells whether a hidden piece moved", () => {
    // Rooms saved by older versions still mark the pieces that moved.
    const old = [...board];
    old[at("A10")] = { ...old[at("A10")]!, moved: true } as (typeof old)[number];
    expect(boardFor(old, "a")[at("A10")]).toEqual({ side: "b", kind: null, revealed: false });
  });

  it("shows everything once the game is over", () => {
    expect(boardFor(board, "a", true)[at("A10")]?.kind).toBe("commander");
  });
});
