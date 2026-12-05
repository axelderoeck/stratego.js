import { describe, expect, it } from "vitest";
import {
  CLASSIC,
  MAPS,
  displayIndex,
  randomFill,
  setupError,
  squareName,
} from "../engine/index.ts";
import { seeded } from "../engine/testing.ts";
import { TEMPLATE_FIELD, freeName, isTemplate, kindsOf, placementsOf } from "./templates.ts";

/** A full army in a random order, as a template. */
const army = (seed: number) =>
  kindsOf(TEMPLATE_FIELD, "a", randomFill(TEMPLATE_FIELD, "a", [], seeded(seed)))!;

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

  it("fit every map on both sides and look the same to either player", () => {
    const kinds = army(2);
    for (const { field } of MAPS) {
      const a = placementsOf(field, "a", kinds);
      const b = placementsOf(field, "b", kinds);
      expect(setupError(field, "a", a)).toBeNull();
      expect(setupError(field, "b", b)).toBeNull();
      a.forEach(({ square }, index) => {
        expect(displayIndex(field, square, "a")).toBe(displayIndex(field, b[index].square, "b"));
      });
      expect(kindsOf(field, "a", a)).toEqual(kinds);
      expect(kindsOf(field, "b", [...b].reverse())).toEqual(kinds);
    }
  });

  it("are made of full armies only", () => {
    const placements = placementsOf(CLASSIC, "a", army(3));
    expect(kindsOf(CLASSIC, "a", placements.slice(1))).toBeNull();
    expect(kindsOf(CLASSIC, "b", placements)).toBeNull();
  });

  it("are checked when they are loaded from storage", () => {
    const kinds = army(4);
    const template = { id: "x1", name: "Fortress", kinds, updatedAt: 1 };
    expect(isTemplate(template)).toBe(true);
    expect(isTemplate({ ...template, kinds: kinds.slice(1) })).toBe(false);
    expect(isTemplate({ ...template, kinds: [...kinds.slice(1), "dragon"] })).toBe(false);
    const noBanner = kinds.map((kind) => (kind === "banner" ? "scout" : kind));
    expect(isTemplate({ ...template, kinds: noBanner })).toBe(false);
    expect(isTemplate({ ...template, name: 3 })).toBe(false);
    expect(isTemplate(null)).toBe(false);
  });

  it("get the first free numbered name", () => {
    const numbered = (count: number) => `Setup ${count}`;
    expect(freeName([], numbered)).toBe("Setup 1");
    expect(freeName(["Setup 1", "Setup 3", "Fortress"], numbered)).toBe("Setup 2");
  });
});
