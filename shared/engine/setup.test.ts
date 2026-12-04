import { describe, expect, it } from "vitest";
import { ARMY_SIZE } from "./army.ts";
import { randomFill, setupError, trayCounts } from "./setup.ts";
import { at, seeded } from "./testing.ts";
import type { Placement } from "./types.ts";

const full = (side: "a" | "b", seed = 1) => randomFill(side, [], seeded(seed));

describe("setup", () => {
  it("fills a whole zone with one army", () => {
    for (const side of ["a", "b"] as const) {
      const setup = full(side);
      expect(setup).toHaveLength(ARMY_SIZE);
      expect(setupError(side, setup)).toBeNull();
    }
  });

  it("keeps placed pieces and fills the rest", () => {
    const placed: Placement[] = [
      { square: at("A1"), kind: "banner" },
      { square: at("B1"), kind: "mine" },
    ];
    const setup = randomFill("a", placed, seeded(7));
    expect(setup.slice(0, 2)).toEqual(placed);
    expect(setupError("a", setup)).toBeNull();
  });

  it("is repeatable with the same random source", () => {
    expect(full("a", 3)).toEqual(full("a", 3));
  });

  it("counts what is left in the tray", () => {
    const counts = trayCounts([
      { square: at("A1"), kind: "scout" },
      { square: at("B1"), kind: "scout" },
      { square: at("C1"), kind: "banner" },
    ]);
    expect(counts.scout).toBe(6);
    expect(counts.banner).toBe(0);
    expect(counts.mine).toBe(6);
  });

  it("refuses incomplete or broken setups", () => {
    const setup = full("a");
    expect(setupError("a", setup.slice(1))).toBe("count");
    expect(setupError("b", setup)).toBe("square");

    const duplicate = setup.map((p, i) => (i === 1 ? { ...p, square: setup[0].square } : p));
    expect(setupError("a", duplicate)).toBe("duplicate");

    const twoBanners = setup.map((p) => (p.kind === "spy" ? { ...p, kind: "banner" as const } : p));
    expect(setupError("a", twoBanners)).toBe("kind");

    const unknown = setup.map((p, i) => (i === 0 ? { ...p, kind: "king" } : p)) as Placement[];
    expect(setupError("a", unknown)).toBe("kind");
    expect(setupError("a", null as unknown as Placement[])).toBe("count");
  });
});
