import { describe, expect, it } from "vitest";
import { DEFAULT_MAP, MAPS } from "@shared/engine";
import { RANDOM_MAP, pickMap } from "./maps";

describe("pickMap", () => {
  it("keeps a chosen map and replaces an unknown one with the default", () => {
    expect(pickMap("lavaFords")).toBe("lavaFords");
    expect(pickMap("atlantis")).toBe(DEFAULT_MAP);
  });

  it("picks any map for a random choice", () => {
    expect(pickMap(RANDOM_MAP, () => 0)).toBe(MAPS[0].id);
    expect(pickMap(RANDOM_MAP, () => 0.999)).toBe(MAPS[MAPS.length - 1].id);
  });
});

describe("map styles", () => {
  it("are all drawn in maps.css", async () => {
    const { default: css } = await import("@/maps.css?raw");
    for (const style of new Set(MAPS.map((map) => map.style))) {
      expect(css).toContain(`[data-map-style="${style}"] {`);
    }
  });
});
