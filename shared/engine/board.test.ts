import { describe, expect, it } from "vitest";
import {
  CLASSIC,
  blockedAreas,
  displayIndex,
  fieldOf,
  inZone,
  isBlocked,
  shownArea,
  squareName,
  zoneSquares,
} from "./board.ts";
import { at } from "./testing.ts";

/** Twelve rows: two open rows around the classic lakes. */
const LONG = fieldOf(["..........", "..##..##..", "..##..##..", ".........."]);

describe("board", () => {
  it("has two 2x2 lakes in the middle of the classic field", () => {
    const lakes = ["C5", "D5", "C6", "D6", "G5", "H5", "G6", "H6"].map((name) => at(name));
    expect(lakes.every((square) => isBlocked(CLASSIC, square))).toBe(true);
    const open = ["A5", "E5", "F6", "J6", "C4", "C7"].map((name) => at(name));
    expect(open.some((square) => isBlocked(CLASSIC, square))).toBe(false);
  });

  it("reads a field from its middle rows", () => {
    expect(CLASSIC.rows).toBe(10);
    expect(LONG.rows).toBe(12);
    expect(isBlocked(LONG, at("C6", LONG))).toBe(true);
    expect(isBlocked(LONG, at("C5", LONG))).toBe(false);
  });

  it("gives each side the four rows on its own end", () => {
    for (const field of [CLASSIC, LONG]) {
      expect(zoneSquares(field, "a")).toHaveLength(40);
      expect(zoneSquares(field, "b")).toHaveLength(40);
      expect(inZone(field, "a", at("A1", field))).toBe(true);
      expect(inZone(field, "a", at("J4", field))).toBe(true);
      expect(inZone(field, "a", at("A5", field))).toBe(false);
      expect(inZone(field, "b", at(`A${field.rows}`, field))).toBe(true);
      expect(inZone(field, "b", at(`A${field.rows - 4}`, field))).toBe(false);
    }
    expect(inZone(LONG, "a", 120)).toBe(false);
  });

  it("turns the field around for side b", () => {
    expect(displayIndex(CLASSIC, 0, "a")).toBe(0);
    expect(displayIndex(CLASSIC, 0, "b")).toBe(99);
    expect(displayIndex(CLASSIC, at("A1"), "b")).toBe(9);
    expect(displayIndex(LONG, 0, "b")).toBe(119);
  });

  it("names squares like a map", () => {
    expect(squareName(CLASSIC, 90)).toBe("A1");
    expect(squareName(CLASSIC, 9)).toBe("J10");
    expect(squareName(CLASSIC, at("E4"))).toBe("E4");
    expect(squareName(LONG, 110)).toBe("A1");
    expect(squareName(LONG, 0)).toBe("A12");
  });

  it("groups blocked squares into areas", () => {
    expect(blockedAreas(CLASSIC)).toEqual([
      { x: 2, y: 4, width: 2, height: 2 },
      { x: 6, y: 4, width: 2, height: 2 },
    ]);
    const river = fieldOf(["##.####.##", "##.####.##"]);
    expect(blockedAreas(river).map((area) => area.width)).toEqual([2, 4, 2]);
  });

  it("turns areas around for side b", () => {
    const area = { x: 1, y: 5, width: 2, height: 1 };
    expect(shownArea(LONG, area, "a")).toBe(area);
    expect(shownArea(LONG, area, "b")).toEqual({ x: 7, y: 6, width: 2, height: 1 });
  });
});
