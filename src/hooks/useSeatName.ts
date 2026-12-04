import { useTranslation } from "react-i18next";
import type { Side } from "@shared/engine";
import type { GameView } from "@shared/protocol";

/** A player's name, or "You" / "Opponent" when they did not give one. */
export function useSeatName(view: GameView, side: Side) {
  const { t } = useTranslation();
  return view.seats[side].name || t(side === view.you ? "game.you" : "game.opponent");
}
