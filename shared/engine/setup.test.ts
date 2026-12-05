import { describe, expect, it } from "vitest";
import { CLASSIC_ARMY, tally } from "./army.ts";
import { CLASSIC, inZone, isBlocked } from "./board.ts";
import { mapOf } from "./maps.ts";
import { fieldFor, randomFill, setupError, trayCounts } from "./setup.ts";
import { at, seeded } from "./testing.ts";
import type { Placement } from "./types.ts";

const full = (side: "a" | "b", seed = 1) =>
  randomFill(CLASSIC, side, [], CLASSIC_ARMY, seeded(seed));

describe("setup", () => {
  it("fills a whole zone with one army", () => {
    for (const side of ["a", "b"] as const) {
      const setup = full(side);
      expect(setup).toHaveLength(40);
      expect(setupError(CLASSIC, side, setup, CLASSIC_ARMY)).toBeNull();
    }
  });

  it("keeps placed pieces and fills the rest", () => {
    const placed: Placement[] = [
      { square: at("A1"), kind: "banner" },
      { square: at("B1"), kind: "mine" },
    ];
    const setup = randomFill(CLASSIC, "a", placed, CLASSIC_ARMY, seeded(7));
    expect(setup.slice(0, 2)).toEqual(placed);
    expect(setupError(CLASSIC, "a", setup, CLASSIC_ARMY)).toBeNull();
  });

  it("is repeatable with the same random source", () => {
    expect(full("a", 3)).toEqual(full("a", 3));
  });

  it("counts what is left in the tray", () => {
    const counts = trayCounts(
      [
        { square: at("A1"), kind: "scout" },
        { square: at("B1"), kind: "scout" },
        { square: at("C1"), kind: "banner" },
      ],
      CLASSIC_ARMY,
    );
    expect(counts.scout).toBe(6);
    expect(counts.banner).toBe(0);
    expect(counts.mine).toBe(6);
  });

  it("refuses incomplete or broken setups", () => {
    const setup = full("a");
    expect(setupError(CLASSIC, "a", setup.slice(1), CLASSIC_ARMY)).toBe("count");
    expect(setupError(CLASSIC, "b", setup, CLASSIC_ARMY)).toBe("square");

    const duplicate = setup.map((p, i) => (i === 1 ? { ...p, square: setup[0].square } : p));
    expect(setupError(CLASSIC, "a", duplicate, CLASSIC_ARMY)).toBe("duplicate");

    const twoBanners = setup.map((p) => (p.kind === "spy" ? { ...p, kind: "banner" as const } : p));
    expect(setupError(CLASSIC, "a", twoBanners, CLASSIC_ARMY)).toBe("kind");

    const unknown = setup.map((p, i) => (i === 0 ? { ...p, kind: "king" } : p)) as Placement[];
    expect(setupError(CLASSIC, "a", unknown, CLASSIC_ARMY)).toBe("kind");
    expect(setupError(CLASSIC, "a", null as unknown as Placement[], CLASSIC_ARMY)).toBe("count");
  });
});

describe("custom armies", () => {
  it("fills a small army and leaves the rest of the zone empty", () => {
    const army = { ...tally([]), commander: 1, scout: 5, banner: 1 };
    const setup = randomFill(CLASSIC, "b", [], army, seeded(4));
    expect(setup).toHaveLength(7);
    expect(setupError(CLASSIC, "b", setup, army)).toBeNull();
    expect(setupError(CLASSIC, "b", setup, CLASSIC_ARMY)).toBe("count");
    expect(trayCounts(setup.slice(1), army)[setup[0].kind]).toBe(1);
  });

  it("sets a big army up on more rows where the map has room", () => {
    const army = { ...CLASSIC_ARMY, scout: 18 };
    const field = fieldFor(mapOf("caravanRoad").field, army);
    expect(field.zoneRows).toBe(5);
    expect(fieldFor(CLASSIC, CLASSIC_ARMY).zoneRows).toBe(4);
    for (const side of ["a", "b"] as const) {
      const setup = randomFill(field, side, [], army, seeded(9));
      expect(setup).toHaveLength(50);
      expect(setup.every(({ square }) => inZone(field, side, square))).toBe(true);
      expect(setup.some(({ square }) => isBlocked(field, square))).toBe(false);
      expect(setupError(field, side, setup, army)).toBeNull();
    }
  });
});
