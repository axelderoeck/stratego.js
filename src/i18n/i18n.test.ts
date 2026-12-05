import { describe, expect, it } from "vitest";
import { LAYOUTS, MAPS } from "@shared/engine";
import en from "./en.json";
import nl from "./nl.json";

/** Every key path in a nested translation object. */
function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("translations", () => {
  it("have the same keys in every language", () => {
    expect(keys(nl).sort()).toEqual(keys(en).sort());
  });

  it("have no empty strings", () => {
    const empty = (value: unknown): boolean =>
      typeof value === "string" ? value.trim() === "" : Object.values(value as object).some(empty);
    expect(empty(en)).toBe(false);
    expect(empty(nl)).toBe(false);
  });

  it("name every map and describe every layout", () => {
    for (const map of MAPS) expect(en.maps.names).toHaveProperty(map.id);
    for (const layout of Object.keys(LAYOUTS)) expect(en.maps.layouts).toHaveProperty(layout);
  });

  it("never use em dashes", () => {
    expect(JSON.stringify(en)).not.toContain("\u2014");
    expect(JSON.stringify(nl)).not.toContain("\u2014");
  });
});
