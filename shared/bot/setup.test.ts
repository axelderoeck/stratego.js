import { describe, expect, it } from "vitest";
import {
  CLASSIC,
  CLASSIC_ARMY,
  armySize,
  fieldFor,
  mapOf,
  neighbours,
  row,
  setupError,
  tally,
} from "../engine/index.ts";
import { seeded } from "../engine/testing.ts";
import { botSetup } from "./setup.ts";

describe("botSetup", () => {
  it("sets up any army on any map with room for it, on both sides", () => {
    const armies = [
      CLASSIC_ARMY,
      { ...tally([]), general: 1, scout: 4, mine: 2, banner: 1 },
      { ...tally([]), scout: 3 },
      { ...CLASSIC_ARMY, scout: 18 },
      { ...CLASSIC_ARMY, banner: 3, mine: 12, scout: 2 },
    ];
    for (const army of armies) {
      for (const map of ["meadow", "glacierPass"].map(mapOf)) {
        if (armySize(army) > map.capacity) continue;
        const field = fieldFor(map.field, army);
        for (const side of ["a", "b"] as const) {
          for (let seed = 1; seed <= 5; seed++) {
            const setup = botSetup(field, army, side, seeded(seed));
            expect(setupError(field, side, setup, army)).toBeNull();
          }
        }
      }
    }
  });

  it("keeps the banner on the back row with mines around it", () => {
    for (let seed = 1; seed <= 10; seed++) {
      const setup = botSetup(CLASSIC, CLASSIC_ARMY, "b", seeded(seed));
      const banner = setup.find(({ kind }) => kind === "banner")!.square;
      const mines = setup.filter(({ kind }) => kind === "mine").map(({ square }) => square);
      expect(row(banner)).toBe(0);
      expect(neighbours(CLASSIC, banner).every((square) => mines.includes(square))).toBe(true);
    }
  });

  it("sets up differently every game", () => {
    const setup = (seed: number) => botSetup(CLASSIC, CLASSIC_ARMY, "a", seeded(seed));
    expect(setup(1)).not.toEqual(setup(2));
  });
});
