import { describe, expect, it } from "vitest";
import scenery from "./scenery.json";

// Sizes are in percent of the field's width, heights in percent of its
// height; a square field (10 rows) is the tightest case.
const sides = Object.values(scenery);

describe("scenery", () => {
  it("keeps clear of the field, and off the narrow margins of a phone", () => {
    for (const { x, y, w, h } of sides.flat()) {
      expect(x).toBeGreaterThanOrEqual(3);
      expect(Math.min(w, h)).toBeGreaterThan(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y + h).toBeLessThanOrEqual(100);
    }
  });

  it("never stacks two features on one side", () => {
    for (const features of sides) {
      features.forEach((a, i) =>
        features.slice(i + 1).forEach((b) => {
          const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
          expect(apart).toBe(true);
        }),
      );
    }
  });
});
