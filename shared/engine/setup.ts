import { KINDS, armySize, isKind, tally } from "./army.ts";
import { inZone, isBlocked, isSquare, zoneRowsFor, zoneSquares } from "./board.ts";
import type { Field } from "./board.ts";
import type { Army, PieceKind, Placement, Side } from "./types.ts";

export type SetupError = "count" | "square" | "duplicate" | "kind";

/** The field of a game: the map's field with setup zones deep enough for the army. */
export const fieldFor = (field: Field, army: Army): Field => ({
  ...field,
  zoneRows: zoneRowsFor(armySize(army)),
});

/** Why a setup is not the whole army on open squares of the side's zone, or null when it is. */
export function setupError(
  field: Field,
  side: Side,
  placements: Placement[],
  army: Army,
): SetupError | null {
  if (!Array.isArray(placements) || placements.length !== armySize(army)) return "count";
  const used = new Set<number>();
  for (const placement of placements) {
    const square = placement?.square;
    if (!isSquare(square) || !inZone(field, side, square) || isBlocked(field, square)) {
      return "square";
    }
    if (used.has(square)) return "duplicate";
    if (!isKind(placement.kind)) return "kind";
    used.add(square);
  }
  const counts = tally(placements.map((p) => p.kind));
  return KINDS.every((kind) => counts[kind] === army[kind]) ? null : "kind";
}

/** How many pieces of each kind are still waiting to be placed. */
export function trayCounts(placements: Placement[], army: Army): Army {
  const placed = tally(placements.map((p) => p.kind));
  const entries = KINDS.map((kind) => [kind, Math.max(0, army[kind] - placed[kind])]);
  return Object.fromEntries(entries) as Army;
}

/** Put every piece still in the tray on a random free square of the zone. */
export function randomFill(
  field: Field,
  side: Side,
  placements: Placement[],
  army: Army,
  random = Math.random,
) {
  const taken = new Set(placements.map((p) => p.square));
  const free = shuffle(
    zoneSquares(field, side).filter((square) => !taken.has(square) && !isBlocked(field, square)),
    random,
  );
  const left = trayCounts(placements, army);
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
