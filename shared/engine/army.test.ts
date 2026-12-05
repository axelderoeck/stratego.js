import { describe, expect, it } from "vitest";
import { CLASSIC_ARMY, armyError, armySize, parseArmy, sameArmy, tally } from "./army.ts";

describe("armies", () => {
  it("has 40 pieces in the classic army", () => {
    expect(armySize(CLASSIC_ARMY)).toBe(40);
    expect(CLASSIC_ARMY.scout).toBe(8);
    expect(sameArmy(CLASSIC_ARMY, { ...CLASSIC_ARMY })).toBe(true);
    expect(sameArmy(CLASSIC_ARMY, { ...CLASSIC_ARMY, spy: 2 })).toBe(false);
  });

  it("reads an army from outside, with missing kinds at 0", () => {
    expect(parseArmy({ scout: 3, banner: 1 })).toEqual({ ...tally([]), scout: 3, banner: 1 });
    expect(parseArmy({ ...CLASSIC_ARMY })).toEqual(CLASSIC_ARMY);
    for (const value of [null, "army", [1, 2], { scout: -1 }, { scout: 2.5 }, { king: 1 }]) {
      expect(parseArmy(value)).toBeNull();
    }
  });

  it("refuses an army that cannot move or has no room", () => {
    expect(armyError(CLASSIC_ARMY, 40)).toBeNull();
    expect(armyError({ ...tally([]), scout: 1 }, 40)).toBeNull();
    expect(armyError({ ...tally([]), mine: 6, banner: 1 }, 40)).toBe("immobile");
    expect(armyError(tally([]), 40)).toBe("immobile");
    expect(armyError({ ...CLASSIC_ARMY, scout: 9 }, 40)).toBe("size");
    expect(armyError({ ...CLASSIC_ARMY, scout: 9 }, 50)).toBeNull();
  });
});
