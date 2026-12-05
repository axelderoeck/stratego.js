import { describe, expect, it } from "vitest";
import { canMove, isRepetition, targets } from "./moves.ts";
import { CLASSIC, fieldOf, squareName } from "./board.ts";
import { at, boardWith } from "./testing.ts";
import type { Step } from "./types.ts";

const names = (squares: number[]) => squares.map((square) => squareName(CLASSIC, square)).sort();

describe("targets", () => {
  it("only crosses a river at its fords", () => {
    const fords = fieldOf(["##.####.##", "##.####.##"]);
    const board = boardWith({ C4: ["a", "scout"], D4: ["a", "scout"] }, fords);
    const ahead = targets(fords, board, at("C4", fords)).map((s) => squareName(fords, s));
    expect(ahead).toEqual(expect.arrayContaining(["C5", "C6", "C10"]));
    // D5 is river: D4 can only go back or sideways.
    const blocked = targets(fords, board, at("D4", fords)).map((s) => squareName(fords, s));
    expect(blocked.sort()).toEqual(["D1", "D2", "D3", "E4", "F4", "G4", "H4", "I4", "J4"]);
  });

  it("moves one square up, down, left or right", () => {
    const board = boardWith({ E2: ["a", "captain"] });
    expect(names(targets(CLASSIC, board, at("E2")))).toEqual(["D2", "E1", "E3", "F2"]);
  });

  it("stops at the board edge, own pieces and lakes", () => {
    const board = boardWith({ A1: ["a", "major"], B1: ["a", "mine"], C4: ["a", "sergeant"] });
    expect(names(targets(CLASSIC, board, at("A1")))).toEqual(["A2"]);
    expect(names(targets(CLASSIC, board, at("C4")))).toEqual(["B4", "C3", "D4"]);
  });

  it("may attack an adjacent enemy", () => {
    const board = boardWith({ E4: ["a", "captain"], E5: ["b", "scout"] });
    expect(targets(CLASSIC, board, at("E4"))).toContain(at("E5"));
  });

  it("never moves mines or the banner", () => {
    const board = boardWith({ E2: ["a", "mine"], F2: ["a", "banner"] });
    expect(targets(CLASSIC, board, at("E2"))).toEqual([]);
    expect(targets(CLASSIC, board, at("F2"))).toEqual([]);
  });

  it("lets a scout run over empty squares and attack at the end", () => {
    const board = boardWith({ A1: ["a", "scout"], A7: ["b", "sergeant"], D1: ["a", "mine"] });
    expect(names(targets(CLASSIC, board, at("A1")))).toEqual([
      "A2",
      "A3",
      "A4",
      "A5",
      "A6",
      "A7",
      "B1",
      "C1",
    ]);
  });

  it("does not let a scout jump over pieces or lakes", () => {
    const board = boardWith({ C3: ["a", "scout"], C2: ["b", "spy"], A3: ["b", "mine"] });
    expect(names(targets(CLASSIC, board, at("C3")))).toEqual([
      "A3",
      "B3",
      "C2",
      "C4",
      "D3",
      "E3",
      "F3",
      "G3",
      "H3",
      "I3",
      "J3",
    ]);
  });

  it("cannot move a piece the viewer cannot see", () => {
    const board = [...boardWith({})];
    const hidden = board.map((_, s) =>
      s === at("E4") ? { side: "b" as const, kind: null } : null,
    );
    expect(targets(CLASSIC, hidden, at("E4"))).toEqual([]);
  });
});

describe("back and forth", () => {
  const a = at("E2");
  const b = at("E3");
  const steps = (...list: [number, number][]): Step[] => list.map(([from, to]) => ({ from, to }));

  it("refuses a fourth move between the same two squares", () => {
    const recent = steps([a, b], [b, a], [a, b]);
    expect(isRepetition(recent, b, a)).toBe(true);
    expect(isRepetition(recent, b, at("F3"))).toBe(false);
  });

  it("allows it again after another move", () => {
    const recent = steps([b, a], [a, b], [at("A1"), at("A2")]);
    expect(isRepetition(recent, b, a)).toBe(false);
  });

  it("drops the refused square from the targets", () => {
    const board = boardWith({ E3: ["a", "captain"] });
    const recent = steps([a, b], [b, a], [a, b]);
    expect(targets(CLASSIC, board, b, recent)).not.toContain(a);
  });
});

describe("canMove", () => {
  it("is false when only mines and the banner are left", () => {
    const board = boardWith({ A1: ["a", "mine"], B1: ["a", "banner"], J10: ["b", "scout"] });
    expect(canMove(CLASSIC, board, "a", [])).toBe(false);
    expect(canMove(CLASSIC, board, "b", [])).toBe(true);
  });
});
