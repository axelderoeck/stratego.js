import { MAPS, mapOf } from "@shared/engine";

/** The map choice that lets the game pick any map when it starts. */
export const RANDOM_MAP = "random";

/** The map to create a game on: the chosen one, or a random one. */
export function pickMap(choice: string, random = Math.random) {
  if (choice === RANDOM_MAP) return MAPS[Math.floor(random() * MAPS.length)].id;
  return mapOf(choice).id;
}
