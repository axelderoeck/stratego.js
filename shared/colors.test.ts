import { describe, expect, it } from "vitest";
import { colorsFor, isArmyColor } from "./colors.ts";

describe("army colors", () => {
  it("gives the other seat the other color", () => {
    expect(colorsFor("red")).toEqual({ a: "red", b: "blue" });
    expect(colorsFor("blue")).toEqual({ a: "blue", b: "red" });
    expect(colorsFor("blue")).toBe(colorsFor("blue"));
  });

  it("knows only red and blue", () => {
    expect(isArmyColor("blue")).toBe(true);
    expect(isArmyColor("green")).toBe(false);
    expect(isArmyColor(undefined)).toBe(false);
  });
});
