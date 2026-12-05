import { describe, expect, it } from "vitest";
import {
  CLASSIC,
  CLASSIC_ARMY,
  MAPS,
  armySize,
  displayIndex,
  fieldFor,
  randomFill,
  sameArmy,
  setupError,
  squareName,
  tally,
} from "../engine/index.ts";
import type { Army } from "../engine/index.ts";
import { seeded } from "../engine/testing.ts";
import { armyOf, freeName, isTemplate, kindsOf, placementsOf, templateField } from "./templates.ts";

/** An army in a random order, as a template. */
function army(seed: number, pieces: Army = CLASSIC_ARMY) {
  const field = templateField(pieces);
  return kindsOf(field, "a", randomFill(field, "a", [], pieces, seeded(seed)), pieces)!;
}

const SMALL = { ...tally([]), general: 1, scout: 4, mine: 2, banner: 1 };
const BIG = { ...CLASSIC_ARMY, scout: 18 };

describe("templates", () => {
  it("start at the left of the front row, as the player sees it", () => {
    const kinds = army(1);
    const a = placementsOf(CLASSIC, "a", kinds);
    expect(squareName(CLASSIC, a[0].square)).toBe("A4");
    expect(squareName(CLASSIC, a[39].square)).toBe("J1");
    // Side b sees the field turned around: its left is file J.
    const b = placementsOf(CLASSIC, "b", kinds);
    expect(squareName(CLASSIC, b[0].square)).toBe("J7");
    expect(squareName(CLASSIC, b[39].square)).toBe("A10");
  });

  it("fit every map with room for the army, on both sides, and look the same to either player", () => {
    for (const pieces of [CLASSIC_ARMY, SMALL, BIG]) {
      const kinds = army(2, pieces);
      expect(sameArmy(armyOf(kinds), pieces)).toBe(true);
      for (const map of MAPS.filter((map) => armySize(pieces) <= map.capacity)) {
        const field = fieldFor(map.field, pieces);
        const a = placementsOf(field, "a", kinds);
        const b = placementsOf(field, "b", kinds);
        expect(setupError(field, "a", a, pieces)).toBeNull();
        expect(setupError(field, "b", b, pieces)).toBeNull();
        a.forEach(({ square }, index) => {
          expect(displayIndex(field, square, "a")).toBe(displayIndex(field, b[index].square, "b"));
        });
        expect(kindsOf(field, "a", a, pieces)).toEqual(kinds);
        expect(kindsOf(field, "b", [...b].reverse(), pieces)).toEqual(kinds);
      }
    }
  });

  it("keep the empty squares of a small army and the fifth row of a big one", () => {
    expect(army(5, SMALL)).toHaveLength(40);
    expect(army(5, SMALL).filter(Boolean)).toHaveLength(8);
    expect(army(5, BIG)).toHaveLength(50);
  });

  it("are made of whole armies only", () => {
    const placements = placementsOf(CLASSIC, "a", army(3));
    expect(kindsOf(CLASSIC, "a", placements.slice(1), CLASSIC_ARMY)).toBeNull();
    expect(kindsOf(CLASSIC, "b", placements, CLASSIC_ARMY)).toBeNull();
  });

  it("are checked when they are loaded from storage", () => {
    const kinds = army(4);
    const template = { id: "x1", name: "Fortress", kinds, updatedAt: 1 };
    expect(isTemplate(template)).toBe(true);
    // Any army that can play, on the rows it needs.
    expect(isTemplate({ ...template, kinds: [...kinds.slice(1), null] })).toBe(true);
    expect(isTemplate({ ...template, kinds: army(6, BIG) })).toBe(true);
    expect(isTemplate({ ...template, kinds: kinds.slice(1) })).toBe(false);
    expect(isTemplate({ ...template, kinds: [...kinds, ...Array(10).fill(null)] })).toBe(false);
    expect(isTemplate({ ...template, kinds: [...kinds.slice(1), "dragon"] })).toBe(false);
    const immobile = kinds.map((kind) => (kind === "mine" || kind === "banner" ? kind : null));
    expect(isTemplate({ ...template, kinds: immobile })).toBe(false);
    expect(isTemplate({ ...template, name: 3 })).toBe(false);
    expect(isTemplate(null)).toBe(false);
  });

  it("get the first free numbered name", () => {
    const numbered = (count: number) => `Setup ${count}`;
    expect(freeName([], numbered)).toBe("Setup 1");
    expect(freeName(["Setup 1", "Setup 3", "Fortress"], numbered)).toBe("Setup 2");
  });
});
