import { describe, expect, it } from "vitest";
import { MAPS } from "@shared/engine";

describe("map styles", () => {
  it("are all drawn in maps.css", async () => {
    const { default: css } = await import("@/maps.css?raw");
    for (const style of new Set(MAPS.map((map) => map.style))) {
      expect(css).toContain(`[data-map-style="${style}"] {`);
    }
  });
});
