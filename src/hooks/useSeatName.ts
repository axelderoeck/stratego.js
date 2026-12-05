import { useTranslation } from "react-i18next";
import type { Side } from "@shared/engine";
import { isComputer } from "@shared/client/game";
import type { GameView } from "@shared/protocol";

/** A player's name, "Computer" for the computer, or "You" / "Opponent" when they gave none. */
export function useSeatName(view: GameView, side: Side) {
  const { t } = useTranslation();
  if (isComputer(view, side)) return t("bot.name");
  return view.seats[side].name || t(side === view.you ? "game.you" : "game.opponent");
}
