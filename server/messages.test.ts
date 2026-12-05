import { describe, expect, it } from "vitest";
import { MAPS } from "../shared/engine/index.ts";
import { cleanMap, cleanName, parseMessage } from "./messages.ts";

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

describe("cleanMap", () => {
  it("keeps known maps and falls back to the default", () => {
    expect(cleanMap("lavaFords")).toBe("lavaFords");
    expect(cleanMap("atlantis")).toBe("meadow");
    expect(cleanMap(undefined)).toBe("meadow");
  });

  it("picks any map for a random choice", () => {
    expect(cleanMap("random", () => 0)).toBe(MAPS[0].id);
    expect(cleanMap("random", () => 0.999)).toBe(MAPS[MAPS.length - 1].id);
  });
});

describe("cleanName", () => {
  it("drops control characters and extra spaces and caps the length", () => {
    expect(cleanName("  Ada \n\t Lovelace ")).toBe("Ada Lovelace");
    expect(cleanName("A".repeat(40))).toHaveLength(24);
    expect(cleanName(42)).toBe("");
  });
});
