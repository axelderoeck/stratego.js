import army from "../data/army.json" with { type: "json" };
import type { Army, PieceKind } from "./types.ts";

export interface ArmyEntry {
  kind: PieceKind;
  strength: number;
  /** How many a side gets in the classic army. */
  count: number;
}

/** Every kind of piece, strongest first. Same order everywhere in the UI. */
export const ARMY = army as ArmyEntry[];

export const KINDS: PieceKind[] = ARMY.map((entry) => entry.kind);

const BY_KIND = new Map(ARMY.map((entry) => [entry.kind, entry]));

export const strength = (kind: PieceKind) => BY_KIND.get(kind)!.strength;

export const isKind = (value: unknown): value is PieceKind =>
  typeof value === "string" && BY_KIND.has(value as PieceKind);

/** Mines and the banner never move. */
export const isMobile = (kind: PieceKind) => kind !== "mine" && kind !== "banner";

/** Count pieces per kind. */
export function tally(kinds: Iterable<PieceKind>): Army {
  const counts = Object.fromEntries(KINDS.map((kind) => [kind, 0])) as Army;
  for (const kind of kinds) counts[kind] += 1;
  return counts;
}

/** The army of every game whose creator did not change it: 40 pieces a side. */
export const CLASSIC_ARMY = Object.fromEntries(
  ARMY.map(({ kind, count }) => [kind, count]),
) as Army;

export const armySize = (army: Army) => KINDS.reduce((sum, kind) => sum + army[kind], 0);

export const sameArmy = (a: Army, b: Army) => KINDS.every((kind) => a[kind] === b[kind]);

/** An army from outside: a whole count from 0 per kind; a missing kind counts 0. */
export function parseArmy(value: unknown): Army | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const army = tally([]);
  for (const [kind, count] of Object.entries(value)) {
    if (!isKind(kind) || !Number.isInteger(count) || count < 0) return null;
    army[kind] = count;
  }
  return army;
}

/** "immobile": nothing in it can move. "size": more pieces than there is room for. */
export type ArmyError = "immobile" | "size";

/** Why an army cannot play with room for `room` pieces a side, or null when it can. */
export function armyError(army: Army, room: number): ArmyError | null {
  if (!KINDS.some((kind) => isMobile(kind) && army[kind] > 0)) return "immobile";
  return armySize(army) > room ? "size" : null;
}
