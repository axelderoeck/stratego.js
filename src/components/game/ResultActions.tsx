import { Eye, House, LoaderCircle, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSeatName } from "@/hooks/useSeatName";
import { connection } from "@/utils/connection";

/** After the game: ask for a rematch, look at the board, or leave. */
export function ResultActions({ view, onViewBoard }: { view: GameView; onViewBoard?: () => void }) {
  const { t } = useTranslation();
  const enemy = otherSide(view.you);
  const name = useSeatName(view, enemy);
  const asked = view.seats[view.you].rematch;
  const theyAsked = view.seats[enemy].rematch;

  return (
    <div className="flex flex-col gap-2">
      {theyAsked && !asked && (
        <p className="text-center font-medium">{t("game.over.rematchAsked", { name })}</p>
      )}
      <Button size="lg" disabled={asked} onClick={() => connection.send({ t: "rematch" })}>
        {asked ? (
          <LoaderCircle className="animate-spin motion-reduce:animate-none" />
        ) : (
          <RotateCcw />
        )}
        {asked ? t("game.over.rematchSent", { name }) : t("game.over.rematch")}
      </Button>
      {onViewBoard && (
        <Button variant="outline" onClick={onViewBoard}>
          <Eye />
          {t("game.over.viewBoard")}
        </Button>
      )}
      <Link to="/" className={buttonVariants({ variant: "ghost" })}>
        <House />
        {t("game.backHome")}
      </Link>
    </div>
  );
}
