import { neighbours, randomFill, row, zoneSquares } from "../engine/index.ts";
import type { Army, Field, PieceKind, Placement, Side, Square } from "../engine/index.ts";

/**
 * The computer's setup: its banners on the back row with mines around them,
 * half its scouts in the front row to probe the enemy, the rest at random.
 */
export function botSetup(field: Field, army: Army, side: Side, random = Math.random) {
  const free = new Set(zoneSquares(field, side));
  const placements: Placement[] = [];
  /** How far a square is from the back of the zone: 0 is the back row. */
  const depth = (square: Square) => (side === "b" ? row(square) : field.rows - 1 - row(square));
  const inRows = (...rows: number[]) => [...free].filter((square) => rows.includes(depth(square)));

  /** Put a piece on one of these squares, if one is free. */
  function put(kind: PieceKind, squares: Square[]) {
    const open = squares.filter((square) => free.has(square));
    if (!open.length) return false;
    const square = open[Math.floor(random() * open.length)];
    free.delete(square);
    placements.push({ square, kind });
    return true;
  }

  for (let i = 0; i < army.banner; i++) {
    if (!put("banner", inRows(0))) put("banner", [...free]);
  }
  const guarded = placements.flatMap(({ square }) => neighbours(field, square));
  for (let i = 0; i < army.mine; i++) {
    if (!put("mine", guarded) && !put("mine", inRows(0, 1))) put("mine", [...free]);
  }
  for (let i = 0; i < Math.ceil(army.scout / 2); i++) put("scout", inRows(field.zoneRows - 1));
  return randomFill(field, side, placements, army, random);
}
