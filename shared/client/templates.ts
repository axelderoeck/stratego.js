import { ARMY_SIZE, CLASSIC, COLS, ZONE_ROWS, displayIndex, setupError } from "../engine/index.ts";
import type { Field, PieceKind, Placement, Side } from "../engine/index.ts";

/*
 * A template is a saved setup. It keeps the army as the player sees their own
 * four rows, front row first (the row that faces the enemy), each row from
 * left to right. That fits every map and both sides: side b sees the field
 * turned around, so its pieces land mirrored on the board but look the same.
 */

export interface Template {
  id: string;
  name: string;
  /** One full army: 40 kinds, front row first, each row from left to right. */
  kinds: PieceKind[];
  /** When it was last saved (ms). */
  updatedAt: number;
}

export const TEMPLATE_NAME_MAX = 32;

/** The field a template is drawn and edited on: only the four rows of one army, as side a. */
export const TEMPLATE_FIELD: Field = { rows: ZONE_ROWS, blocked: new Set() };

/** Where the first square of a side's zone is drawn: the left of its front row. */
const zoneStart = (field: Field) => (field.rows - ZONE_ROWS) * COLS;

/** Put a template's army on a side's four rows of a field. */
export const placementsOf = (field: Field, side: Side, kinds: readonly PieceKind[]): Placement[] =>
  kinds.map((kind, index) => ({
    square: displayIndex(field, zoneStart(field) + index, side),
    kind,
  }));

/** A setup as a template's kinds, or null while it is not one full army. */
export function kindsOf(field: Field, side: Side, placements: Placement[]): PieceKind[] | null {
  if (setupError(field, side, placements)) return null;
  const kinds = Array<PieceKind>(ARMY_SIZE);
  for (const { square, kind } of placements) {
    kinds[displayIndex(field, square, side) - zoneStart(field)] = kind;
  }
  return kinds;
}

/** One full army in template order. */
export const isTemplateKinds = (value: unknown): value is PieceKind[] =>
  Array.isArray(value) && setupError(CLASSIC, "a", placementsOf(CLASSIC, "a", value)) === null;

/** A stored template that can be placed as it is. */
export function isTemplate(value: unknown): value is Template {
  if (!value || typeof value !== "object") return false;
  const { id, name, kinds, updatedAt } = value as Partial<Record<keyof Template, unknown>>;
  return (
    typeof id === "string" &&
    typeof name === "string" &&
    typeof updatedAt === "number" &&
    isTemplateKinds(kinds)
  );
}

/** The first numbered name that no template has yet: "Setup 1", "Setup 2"... */
export function freeName(names: readonly string[], numbered: (count: number) => string) {
  const taken = new Set(names);
  let count = 1;
  while (taken.has(numbered(count))) count += 1;
  return numbered(count);
}
