import { describe, expect, it } from "vitest";
import {
  COLS,
  ZONE_ROWS,
  col,
  isBlocked,
  maxZoneRows,
  row,
  squareCount,
  toSquare,
  zoneSquares,
} from "./board.ts";
import type { Field } from "./board.ts";
import { DEFAULT_MAP, LAYOUTS, MAPS, MAX_ARMY, isMapId, mapOf } from "./maps.ts";

/** Every open square, reached from side b's zone over open squares. */
function reachable(field: Field) {
  const seen = new Set(zoneSquares(field, "b"));
  const queue = [...seen];
  while (queue.length) {
    const square = queue.pop()!;
    const x = col(square);
    const y = row(square);
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= field.rows) continue;
      const next = toSquare(nx, ny);
      if (!isBlocked(field, next) && !seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return seen.size;
}

describe("maps", () => {
  it("writes every layout as rows of ten open or blocked squares", () => {
    for (const [id, middle] of Object.entries(LAYOUTS)) {
      expect(middle.length, id).toBeGreaterThanOrEqual(2);
      for (const line of middle) expect(line, id).toMatch(/^[.#]{10}$/);
    }
  });

  it("gives every map a fair, open field", () => {
    for (const { id, field, areas } of MAPS) {
      // Both players face the same field: it looks the same turned around.
      for (const square of field.blocked) {
        expect(isBlocked(field, squareCount(field) - 1 - square), id).toBe(true);
      }
      // Each blocked area is a whole rectangle, so it can be drawn as one shape.
      const covered = areas.reduce((sum, area) => sum + area.width * area.height, 0);
      expect(covered, id).toBe(field.blocked.size);
      // Nothing blocked in the setup zones, and every open square can be reached.
      for (const square of field.blocked) {
        expect(row(square), id).toBeGreaterThanOrEqual(ZONE_ROWS);
        expect(row(square), id).toBeLessThan(field.rows - ZONE_ROWS);
      }
      expect(reachable(field), id).toBe(squareCount(field) - field.blocked.size);
      expect(zoneSquares(field, "a"), id).toHaveLength(40);
    }
  });

  it("gives a bigger army more rows where the rows in front of the zones are open", () => {
    const roomy = MAPS.filter((map) => map.capacity > 40).map((map) => map.id);
    expect(roomy).toEqual(["caravanRoad", "jungleRiver", "twinRivers", "glacierPass"]);
    expect(MAX_ARMY).toBe(50);
    for (const { id, field, capacity } of MAPS) {
      const deep = { ...field, zoneRows: maxZoneRows(field) };
      expect(capacity, id).toBe(deep.zoneRows * COLS);
      // The deeper zones are open, and two rows stay between the armies.
      expect(
        zoneSquares(deep, "a").some((s) => isBlocked(field, s)),
        id,
      ).toBe(false);
      expect(field.rows - 2 * deep.zoneRows, id).toBeGreaterThanOrEqual(2);
    }
  });

  it("has unique ids, a known style and the default map", () => {
    const ids = MAPS.map((map) => map.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(MAPS.every((map) => map.obstacle)).toBe(true);
    expect(isMapId(DEFAULT_MAP)).toBe(true);
    expect(MAPS[0].id).toBe(DEFAULT_MAP);
  });

  it("falls back to the default map for an unknown id", () => {
    expect(isMapId("atlantis")).toBe(false);
    expect(isMapId(42)).toBe(false);
    expect(mapOf("atlantis").id).toBe(DEFAULT_MAP);
    expect(mapOf("lavaFords").special).toBe(true);
    expect(mapOf("dunes").special).toBe(false);
  });
});
