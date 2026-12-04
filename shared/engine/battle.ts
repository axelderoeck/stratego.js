import { strength } from "./army.ts";
import type { Outcome, PieceKind } from "./types.ts";

/** Resolve an attack. Both pieces are revealed whatever the outcome. */
export function fight(attacker: PieceKind, defender: PieceKind): Outcome {
  if (defender === "banner") return "attacker";
  if (defender === "mine") return attacker === "sapper" ? "attacker" : "defender";
  // The spy only beats the commander when the spy strikes first.
  if (attacker === "spy" && defender === "commander") return "attacker";
  const difference = strength(attacker) - strength(defender);
  if (difference === 0) return "both";
  return difference > 0 ? "attacker" : "defender";
}
