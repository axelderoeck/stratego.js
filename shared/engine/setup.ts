import { ARMY_SIZE, KINDS, countOf, isKind, tally } from "./army.ts";
import { inZone, isSquare, zoneSquares } from "./board.ts";
import type { Field } from "./board.ts";
import type { PieceKind, Placement, Side } from "./types.ts";

export type SetupError = "count" | "square" | "duplicate" | "kind";

/** Why a setup is not one full army inside the side's zone, or null when it is. */
export function setupError(field: Field, side: Side, placements: Placement[]): SetupError | null {
  if (!Array.isArray(placements) || placements.length !== ARMY_SIZE) return "count";
  const used = new Set<number>();
  for (const placement of placements) {
    if (!isSquare(placement?.square) || !inZone(field, side, placement.square)) return "square";
    if (used.has(placement.square)) return "duplicate";
    if (!isKind(placement.kind)) return "kind";
    used.add(placement.square);
  }
  const counts = tally(placements.map((p) => p.kind));
  return KINDS.every((kind) => counts[kind] === countOf(kind)) ? null : "kind";
}

/** How many pieces of each kind are still waiting to be placed. */
export function trayCounts(placements: Placement[]): Record<PieceKind, number> {
  const placed = tally(placements.map((p) => p.kind));
  const entries = KINDS.map((kind) => [kind, Math.max(0, countOf(kind) - placed[kind])]);
  return Object.fromEntries(entries) as Record<PieceKind, number>;
}

/** Put every piece still in the tray on a random free square of the zone. */
export function randomFill(
  field: Field,
  side: Side,
  placements: Placement[],
  random = Math.random,
) {
  const taken = new Set(placements.map((p) => p.square));
  const free = shuffle(
    zoneSquares(field, side).filter((square) => !taken.has(square)),
    random,
  );
  const left = trayCounts(placements);
  const kinds = KINDS.flatMap((kind) => Array<PieceKind>(left[kind]).fill(kind));
  const added = kinds.slice(0, free.length).map((kind, i) => ({ square: free[i], kind }));
  return [...placements, ...added];
}

/** Fisher-Yates shuffle into a new array. */
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
