import { describe, expect, it } from "vitest";
import { displayIndex, inZone, isLake, squareName, zoneSquares } from "./board.ts";
import { at } from "./testing.ts";

describe("board", () => {
  it("has two 2x2 lakes in the middle", () => {
    const lakes = ["C5", "D5", "C6", "D6", "G5", "H5", "G6", "H6"].map(at);
    expect(lakes.every(isLake)).toBe(true);
    expect(["A5", "E5", "F6", "J6", "C4", "C7"].map(at).some(isLake)).toBe(false);
  });

  it("gives each side the four rows on its own end", () => {
    expect(zoneSquares("a")).toHaveLength(40);
    expect(zoneSquares("b")).toHaveLength(40);
    expect(inZone("a", at("A1"))).toBe(true);
    expect(inZone("a", at("J4"))).toBe(true);
    expect(inZone("a", at("A5"))).toBe(false);
    expect(inZone("b", at("A10"))).toBe(true);
    expect(inZone("b", at("A6"))).toBe(false);
  });

  it("turns the board around for side b", () => {
    expect(displayIndex(0, "a")).toBe(0);
    expect(displayIndex(0, "b")).toBe(99);
    expect(displayIndex(at("A1"), "b")).toBe(9);
  });

  it("names squares like a map", () => {
    expect(squareName(90)).toBe("A1");
    expect(squareName(9)).toBe("J10");
    expect(squareName(at("E4"))).toBe("E4");
  });
});
