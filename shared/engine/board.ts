import type { Side, Square } from "./types.ts";

export const SIZE = 10;
export const SQUARES = SIZE * SIZE;

/** Each side sets up on four rows: side b on 0-3, side a on 6-9. */
const ZONE_ROWS: Record<Side, [number, number]> = { a: [6, 9], b: [0, 3] };

/** The two 2x2 lakes in the middle of the board, by their top-left square. */
export const LAKE_ORIGINS: Square[] = [42, 46];

const LAKES = new Set(LAKE_ORIGINS.flatMap((s) => [s, s + 1, s + SIZE, s + SIZE + 1]));

export const col = (square: Square) => square % SIZE;
export const row = (square: Square) => Math.floor(square / SIZE);
export const toSquare = (x: number, y: number): Square => y * SIZE + x;

export const isOnBoard = (x: number, y: number) => x >= 0 && x < SIZE && y >= 0 && y < SIZE;
export const isLake = (square: Square) => LAKES.has(square);

export const otherSide = (side: Side): Side => (side === "a" ? "b" : "a");

export function inZone(side: Side, square: Square) {
  const [from, to] = ZONE_ROWS[side];
  const y = row(square);
  return y >= from && y <= to;
}

/** All squares in a side's setup zone, in board order. */
export function zoneSquares(side: Side): Square[] {
  return Array.from({ length: SQUARES }, (_, s) => s).filter((s) => inZone(side, s));
}

export const isSquare = (value: unknown): value is Square =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) < SQUARES;

/**
 * Where a square is drawn for a viewer: each player sees their own side at the
 * bottom, so side b sees the board turned around.
 */
export const displayIndex = (square: Square, viewer: Side) =>
  viewer === "a" ? square : SQUARES - 1 - square;

/** Map coordinates as side a reads them: files A-J, ranks 1-10 from a's back row. */
export function squareName(square: Square) {
  return `${String.fromCharCode(65 + col(square))}${SIZE - row(square)}`;
}
