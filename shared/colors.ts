import type { Side } from "./engine/index.ts";

/** The colors an army can have. The creator picks one; the other seat gets the other. */
export const ARMY_COLORS = ["red", "blue"] as const;
export type ArmyColor = (typeof ARMY_COLORS)[number];
export const DEFAULT_COLOR: ArmyColor = "red";

export const isArmyColor = (value: unknown): value is ArmyColor =>
  ARMY_COLORS.includes(value as ArmyColor);

const COLORS: Record<ArmyColor, Readonly<Record<Side, ArmyColor>>> = {
  red: { a: "red", b: "blue" },
  blue: { a: "blue", b: "red" },
};

/** Each side's color when the creator (side a) plays `creator`; the same object every time. */
export const colorsFor = (creator: ArmyColor) => COLORS[creator];
