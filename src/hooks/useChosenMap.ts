import { RANDOM_MAP, mapOf } from "@shared/engine";
import { useSettings } from "@/stores/settings";

/** The map picked for new games, to dress boards outside a game; null when it is random. */
export function useChosenMap() {
  const choice = useSettings((state) => state.map);
  return choice === RANDOM_MAP ? null : mapOf(choice);
}
