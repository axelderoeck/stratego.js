import { useTranslation } from "react-i18next";
import { otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { useSeatName } from "@/hooks/useSeatName";
import { cn } from "@/utils/cn";
import { outcomeOf, reasonKey } from "@/utils/game";

/** What is going on, in one line, announced to screen readers when it changes. */
export function Headline({ view, className }: { view: GameView; className?: string }) {
  const { t } = useTranslation();
  const enemy = otherSide(view.you);
  const name = useSeatName(view, enemy);

  let title: string;
  let text: string | null = null;
  if (view.phase === "setup") {
    if (!view.setup) {
      title = t("game.headline.setup");
      text = t("game.setup.hint");
    } else {
      title = view.seats[enemy].taken
        ? t("game.headline.waitingReady", { name })
        : t("game.headline.waitingOpponent");
    }
  } else if (view.phase === "battle") {
    const yours = view.turn === view.you;
    title = yours ? t("game.headline.yourTurn") : t("game.headline.theirTurn", { name });
    text = yours
      ? t("game.battle.hint")
      : t("game.battle.moves", { count: (view.lastMove?.number ?? 0) + 1 });
  } else {
    title = t(`game.over.${outcomeOf(view) ?? "draw"}`);
    text = view.result && t(reasonKey(view.result, view.you), { name });
  }

  return (
    <div className={cn("flex flex-col gap-1", className)} aria-live="polite">
      <h1 className="font-display text-3xl leading-tight font-bold sm:text-4xl">{title}</h1>
      {text && <p className="text-muted-foreground">{text}</p>}
    </div>
  );
}
