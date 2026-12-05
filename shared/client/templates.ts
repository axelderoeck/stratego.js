import {
  COLS,
  MAX_ARMY,
  armyError,
  armySize,
  displayIndex,
  isKind,
  setupError,
  tally,
  zoneRowsFor,
} from "../engine/index.ts";
import type { Army, Field, PieceKind, Placement, Side } from "../engine/index.ts";

/*
 * A template is a saved setup. It keeps the army as the player sees their own
 * rows, front row first (the row that faces the enemy), each row from left to
 * right, with null for an empty square. That fits every map with room for the
 * army, and both sides: side b sees the field turned around, so its pieces
 * land mirrored on the board but look the same.
 */

/** The setup rows, front row first, each from left to right; null is an empty square. */
export type TemplateKinds = (PieceKind | null)[];

export interface Template {
  id: string;
  name: string;
  kinds: TemplateKinds;
  /** When it was last saved (ms). */
  updatedAt: number;
}

export const TEMPLATE_NAME_MAX = 32;

/** The field a template is drawn and edited on: only the rows of one army, as side a. */
export function templateField(army: Army): Field {
  const rows = zoneRowsFor(armySize(army));
  return { rows, zoneRows: rows, blocked: new Set() };
}

/** Where the first square of a side's zone is drawn: the left of its front row. */
const zoneStart = (field: Field) => (field.rows - field.zoneRows) * COLS;

/** Put a template's army on a side's rows of a field for the same army. */
export function placementsOf(field: Field, side: Side, kinds: TemplateKinds): Placement[] {
  return kinds.flatMap((kind, index) =>
    kind ? [{ square: displayIndex(field, zoneStart(field) + index, side), kind }] : [],
  );
}

/** A setup as a template's kinds, or null while it is not the whole army. */
export function kindsOf(
  field: Field,
  side: Side,
  placements: Placement[],
  army: Army,
): TemplateKinds | null {
  if (setupError(field, side, placements, army)) return null;
  const kinds: TemplateKinds = Array(field.zoneRows * COLS).fill(null);
  for (const { square, kind } of placements) {
    kinds[displayIndex(field, square, side) - zoneStart(field)] = kind;
  }
  return kinds;
}

/** The army a template sets up. */
export const armyOf = (kinds: TemplateKinds) => tally(kinds.filter((kind) => kind !== null));

/** An army that can play on some map, in rows of template order. */
export function isTemplateKinds(value: unknown): value is TemplateKinds {
  if (!Array.isArray(value) || !value.every((kind) => kind === null || isKind(kind))) return false;
  const army = armyOf(value);
  return !armyError(army, MAX_ARMY) && value.length === zoneRowsFor(armySize(army)) * COLS;
}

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
