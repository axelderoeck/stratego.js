import army from "../data/army.json" with { type: "json" };
import type { PieceKind } from "./types.ts";

export interface ArmyEntry {
  kind: PieceKind;
  strength: number;
  count: number;
}

/** One side's pieces, strongest first. Same order everywhere in the UI. */
export const ARMY = army as ArmyEntry[];

export const KINDS: PieceKind[] = ARMY.map((entry) => entry.kind);

export const ARMY_SIZE = ARMY.reduce((sum, entry) => sum + entry.count, 0);

const BY_KIND = new Map(ARMY.map((entry) => [entry.kind, entry]));

export const strength = (kind: PieceKind) => BY_KIND.get(kind)!.strength;
export const countOf = (kind: PieceKind) => BY_KIND.get(kind)!.count;

export const isKind = (value: unknown): value is PieceKind =>
  typeof value === "string" && BY_KIND.has(value as PieceKind);

/** Mines and the banner never move. */
export const isMobile = (kind: PieceKind) => kind !== "mine" && kind !== "banner";

/** Count pieces per kind. */
export function tally(kinds: Iterable<PieceKind>): Record<PieceKind, number> {
  const counts = Object.fromEntries(KINDS.map((kind) => [kind, 0])) as Record<PieceKind, number>;
  for (const kind of kinds) counts[kind] += 1;
  return counts;
}
