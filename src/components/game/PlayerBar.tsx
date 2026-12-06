import { useTranslation } from "react-i18next";
import { isComputer, piecesLeft } from "@shared/client/game";
import type { Side } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { TimeLeft } from "@/components/common/TimeLeft";
import { useArmyColors } from "@/hooks/useArmyColors";
import { useSeatName } from "@/hooks/useSeatName";
import { cn } from "@/utils/cn";

/**
 * One player above or below the board: name, side, whether they are here,
 * what they are doing and, while their clock runs, the time they have left.
 */
export function PlayerBar({
  view,
  side,
  className,
}: {
  view: GameView;
  side: Side;
  className?: string;
}) {
  const { t } = useTranslation();
  const seat = view.seats[side];
  const name = useSeatName(view, side);
  const color = useArmyColors()[side];
  const you = side === view.you;
  const moving = view.phase === "battle" && view.turn === side;
  const settingUp = view.phase === "setup" && seat.taken && !seat.ready;
  const presence = t(seat.connected ? "game.status.online" : "game.status.offline");
  const present = seat.taken && !isComputer(view, side);

  const status = !seat.taken
    ? t("game.status.waiting")
    : view.phase === "setup"
      ? t(seat.ready ? "game.status.ready" : "game.status.settingUp")
      : moving
        ? t("game.status.turn")
        : seat.rematch
          ? t("game.status.rematch")
          : t("game.status.pieces", { count: piecesLeft(view, side) });

  return (
    <div
      className={cn(
        "flex h-12 items-center gap-3 rounded-xl border bg-card px-3 shadow-card transition-shadow",
        moving && "ring-2 ring-primary",
        className,
      )}
    >
      <span
        className="token size-6 shrink-0"
        data-color={color}
        role="img"
        aria-label={t(`colors.${color}`)}
      />
      <p className="min-w-0 flex-1 truncate font-semibold">
        {name}
        {you && seat.name && (
          <span className="ml-1.5 font-normal text-muted-foreground">({t("game.you")})</span>
        )}
      </p>
      <p
        className={cn(
          "flex shrink-0 items-center gap-1.5 text-sm",
          moving ? "font-semibold text-foreground" : "text-muted-foreground",
        )}
      >
        {present && (
          <>
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                seat.connected ? "bg-primary" : "bg-muted-foreground/40",
              )}
              title={presence}
              aria-hidden="true"
            />
            <span className="sr-only">{presence}</span>
          </>
        )}
        {status}
        {view.deadline !== null && (moving || settingUp) && (
          <TimeLeft deadline={view.deadline} days={view.days} yours={side === view.you} />
        )}
      </p>
    </div>
  );
}
