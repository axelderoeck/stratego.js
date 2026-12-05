import { describe, expect, it } from "vitest";
import { CLASSIC_ARMY, MAPS, armySize, mapOf } from "../shared/engine/index.ts";
import {
  SUMMARIES_MAX,
  cleanDays,
  cleanName,
  cleanRules,
  parseMessage,
  parseSeats,
} from "./messages.ts";

const parse = (value: unknown) => parseMessage(JSON.stringify(value));

describe("parseMessage", () => {
  it("reads a join and tidies it", () => {
    expect(parse({ t: "join", code: "abcde", name: "  Ada  ", token: "x" })).toEqual({
      t: "join",
      code: "ABCDE",
      name: "Ada",
      token: "x",
    });
    expect(parse({ t: "join", code: 5, name: "Ada" })).toBeNull();
    expect(parse({ t: "join", code: "ABCDE", name: "Ada", token: 7 })).toBeNull();
  });

  it("reads a setup and keeps only squares and kinds", () => {
    const message = parse({ t: "ready", setup: [{ square: 60, kind: "spy", extra: true }] });
    expect(message).toEqual({ t: "ready", setup: [{ square: 60, kind: "spy" }] });
    // Squares past 99 exist on longer maps; the room checks them against its field.
    expect(parse({ t: "ready", setup: [{ square: 1.5, kind: "spy" }] })).toBeNull();
    expect(parse({ t: "ready", setup: [{ square: 60, kind: "king" }] })).toBeNull();
    expect(parse({ t: "ready", setup: "all" })).toBeNull();
  });

  it("reads moves on the board only", () => {
    expect(parse({ t: "move", from: 60, to: 50 })).toEqual({ t: "move", from: 60, to: 50 });
    expect(parse({ t: "move", from: -1, to: 50 })).toBeNull();
    expect(parse({ t: "move", from: 1.5, to: 50 })).toBeNull();
  });

  it("reads the simple messages", () => {
    for (const t of ["unready", "resign", "rematch", "ping"]) expect(parse({ t })).toEqual({ t });
  });

  it("ignores anything else", () => {
    expect(parseMessage("not json")).toBeNull();
    expect(parse([1, 2])).toBeNull();
    expect(parse({ t: "cheat" })).toBeNull();
  });
});

describe("cleanRules", () => {
  const big = { ...CLASSIC_ARMY, scout: 18 };
  const mapOfRules = (map: unknown, army?: unknown, random?: () => number) =>
    cleanRules(map, army, random).map;

  it("keeps known maps and falls back to the default", () => {
    expect(mapOfRules("lavaFords")).toBe("lavaFords");
    expect(mapOfRules("atlantis")).toBe("meadow");
    expect(mapOfRules(undefined)).toBe("meadow");
  });

  it("picks any map for a random choice", () => {
    expect(mapOfRules("random", undefined, () => 0)).toBe(MAPS[0].id);
    expect(mapOfRules("random", undefined, () => 0.999)).toBe(MAPS[MAPS.length - 1].id);
  });

  it("picks a random map with room for a big army", () => {
    for (const draw of [0, 0.3, 0.6, 0.999]) {
      const rules = cleanRules("random", big, () => draw);
      expect(mapOf(rules.map).capacity).toBeGreaterThanOrEqual(50);
      expect(rules.army).toEqual(big);
    }
  });

  it("keeps an army that fits, with missing kinds at 0", () => {
    const small = { commander: 1, scout: 3, banner: 1 };
    const { army } = cleanRules("meadow", small);
    expect(armySize(army)).toBe(5);
    expect(army.mine).toBe(0);
    expect(cleanRules("caravanRoad", big).army).toEqual(big);
  });

  it("plays the classic army instead of one that cannot play", () => {
    for (const army of [
      undefined,
      "all scouts",
      { scout: -1 },
      { scout: 1.5 },
      { dragon: 1, scout: 1 },
      { mine: 6, banner: 1 },
      { scout: 51 },
    ]) {
      expect(cleanRules("caravanRoad", army).army).toEqual(CLASSIC_ARMY);
    }
    // No room on a map with the classic field.
    expect(cleanRules("meadow", big)).toEqual({ map: "meadow", army: CLASSIC_ARMY });
  });
});

describe("cleanName", () => {
  it("drops control characters and extra spaces and caps the length", () => {
    expect(cleanName("  Ada \n\t Lovelace ")).toBe("Ada Lovelace");
    expect(cleanName("A".repeat(40))).toHaveLength(24);
    expect(cleanName(42)).toBe("");
  });
});

describe("cleanDays", () => {
  it("keeps a time per move on offer and falls back to the default", () => {
    expect(cleanDays(7)).toBe(7);
    expect(cleanDays(4)).toBe(3);
    expect(cleanDays("7")).toBe(3);
    expect(cleanDays(undefined)).toBe(3);
  });
});

describe("parseSeats", () => {
  it("keeps well-formed seats, each game once", () => {
    const seats = parseSeats({
      seats: [
        { code: "abcde", token: "t1" },
        { code: "ABCDE", token: "t2" },
        { code: "FGHJK", token: 5 },
        { code: "X".repeat(17), token: "t3" },
        "MNPQR",
      ],
    });
    expect(seats).toEqual([{ code: "ABCDE", token: "t2" }]);
  });

  it("caps the number of games and ignores other bodies", () => {
    const many = Array.from({ length: 80 }, (_, i) => ({ code: `C${i}`, token: "t" }));
    expect(parseSeats({ seats: many })).toHaveLength(SUMMARIES_MAX);
    expect(parseSeats(undefined)).toEqual([]);
    expect(parseSeats({ seats: "ABCDE" })).toEqual([]);
  });
});
