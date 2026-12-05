import type { Side, Square } from "./types.ts";

/** Every field is 10 squares wide. Maps change the rows and the blocked squares. */
export const COLS = 10;
/** Each side sets up on at least its four back rows: room for 40 pieces. */
export const ZONE_ROWS = 4;
/** Rows that stay between the armies when a big army sets up on more rows. */
const MIN_GAP = 2;

/** The shape of a battlefield. */
export interface Field {
  rows: number;
  /** Squares no piece may enter: lakes, rocks, rivers. */
  blocked: ReadonlySet<Square>;
  /** The rows each side sets up on: four, or more in a game with a bigger army. */
  zoneRows: number;
}

/** A blocked area, in squares from the top-left corner as side a sees the field. */
export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const col = (square: Square) => square % COLS;
export const row = (square: Square) => Math.floor(square / COLS);
export const toSquare = (x: number, y: number): Square => y * COLS + x;

/**
 * A field from the rows between the two setup zones, from side b's end to
 * side a's: "#" is blocked, "." is open.
 */
export function fieldOf(middle: readonly string[]): Field {
  const blocked = new Set<Square>();
  middle.forEach((line, y) => {
    [...line].forEach((mark, x) => {
      if (mark === "#") blocked.add(toSquare(x, ZONE_ROWS + y));
    });
  });
  return { rows: middle.length + 2 * ZONE_ROWS, blocked, zoneRows: ZONE_ROWS };
}

/** The classic field: ten by ten with two 2x2 lakes in the middle. */
export const CLASSIC = fieldOf(["..##..##..", "..##..##.."]);

export const squareCount = (field: Field) => field.rows * COLS;

export const isOnField = (field: Field, x: number, y: number) =>
  x >= 0 && x < COLS && y >= 0 && y < field.rows;

export const isBlocked = (field: Field, square: Square) => field.blocked.has(square);

/** The squares next to a square, straight up, right, down and left, on the field. */
export function neighbours(field: Field, square: Square): Square[] {
  const x = col(square);
  const y = row(square);
  const around = [
    [x, y - 1],
    [x + 1, y],
    [x, y + 1],
    [x - 1, y],
  ];
  return around.filter(([nx, ny]) => isOnField(field, nx, ny)).map(([nx, ny]) => toSquare(nx, ny));
}

export const otherSide = (side: Side): Side => (side === "a" ? "b" : "a");

/** Side b sets up on the first rows, side a on the last ones. */
export function inZone(field: Field, side: Side, square: Square) {
  const y = row(square);
  const from = side === "b" ? 0 : field.rows - field.zoneRows;
  return y >= from && y < from + field.zoneRows;
}

const isOpenRow = (field: Field, y: number) =>
  Array.from({ length: COLS }, (_, x) => toSquare(x, y)).every((s) => !field.blocked.has(s));

/**
 * The most rows a side can set up on: its four back rows and the open rows in
 * front of them, keeping two rows between the armies.
 */
export function maxZoneRows(field: Field) {
  let rows = ZONE_ROWS;
  while (
    field.rows - 2 * (rows + 1) >= MIN_GAP &&
    isOpenRow(field, rows) &&
    isOpenRow(field, field.rows - 1 - rows)
  ) {
    rows += 1;
  }
  return rows;
}

/** The most pieces each side can set up on a field. */
export const capacityOf = (field: Field) => maxZoneRows(field) * COLS;

/** The rows an army of this many pieces sets up on: four, or more for a bigger army. */
export const zoneRowsFor = (pieces: number) => Math.max(ZONE_ROWS, Math.ceil(pieces / COLS));

/** All squares in a side's setup zone, in board order. */
export function zoneSquares(field: Field, side: Side): Square[] {
  return Array.from({ length: squareCount(field) }, (_, s) => s).filter((s) =>
    inZone(field, side, s),
  );
}

/** A whole number from 0; the field decides whether that square is on it. */
export const isSquare = (value: unknown): value is Square =>
  Number.isInteger(value) && (value as number) >= 0;

/**
 * Where a square is drawn for a viewer: each player sees their own side at the
 * bottom, so side b sees the field turned around.
 */
export const displayIndex = (field: Field, square: Square, viewer: Side) =>
  viewer === "a" ? square : squareCount(field) - 1 - square;

/** Map coordinates as side a reads them: files A-J, ranks from 1 at a's back row. */
export function squareName(field: Field, square: Square) {
  return `${String.fromCharCode(65 + col(square))}${field.rows - row(square)}`;
}

/** The blocked squares grouped into areas of touching squares, by their bounding boxes. */
export function blockedAreas(field: Field): Area[] {
  const seen = new Set<Square>();
  const areas: Area[] = [];
  for (const start of [...field.blocked].sort((a, b) => a - b)) {
    if (seen.has(start)) continue;
    const group = [start];
    seen.add(start);
    for (let i = 0; i < group.length; i++) {
      const x = col(group[i]);
      const y = row(group[i]);
      for (const [nx, ny] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ]) {
        const next = toSquare(nx, ny);
        if (isOnField(field, nx, ny) && field.blocked.has(next) && !seen.has(next)) {
          seen.add(next);
          group.push(next);
        }
      }
    }
    const xs = group.map(col);
    const ys = group.map(row);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    areas.push({ x, y, width: Math.max(...xs) - x + 1, height: Math.max(...ys) - y + 1 });
  }
  return areas;
}

/** An area as the viewer sees it: side b sees the field turned around. */
export function shownArea(field: Field, area: Area, viewer: Side): Area {
  if (viewer === "a") return area;
  return {
    ...area,
    x: COLS - area.x - area.width,
    y: field.rows - area.y - area.height,
  };
}
