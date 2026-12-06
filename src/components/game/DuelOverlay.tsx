import { useEffect, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { otherSide } from "@shared/engine";
import type { LastMove, PieceKind, Side } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import { useGame } from "@/stores/game";
import { cn } from "@/utils/cn";
import { duelResult } from "@shared/client/game";

const SHOW_MS = 2600;

interface DuelOverlayProps {
  move: LastMove;
  you: Side;
  /** How long the attacker takes to slide over (ms); the fight shows after that. */
  wait: number;
}

/** Both pieces of the last fight, face up, for a moment. A tap closes it sooner. */
export function DuelOverlay({ move, you, wait }: DuelOverlayProps) {
  const { t } = useTranslation();
  const { number } = move;
  const battle = move.battle!;
  const dismiss = () => useGame.setState({ seenMove: number });

  useEffect(() => {
    const timer = setTimeout(() => useGame.setState({ seenMove: number }), wait + SHOW_MS);
    return () => clearTimeout(timer);
  }, [number, wait]);

  const name = (side: Side, kind: PieceKind) =>
    t(side === you ? "game.duel.yours" : "game.duel.theirs", { piece: t(`pieces.${kind}`) });
  const defender = otherSide(move.side);

  return (
    <div
      className="duel-overlay absolute inset-0 z-10 grid place-items-center rounded-lg bg-(--shadow) p-4"
      style={{ "--duel-wait": `${wait}ms` } as CSSProperties}
      onClick={dismiss}
    >
      <div
        role="status"
        className="flex w-full max-w-xs flex-col items-center gap-4 rounded-2xl border bg-popover p-5 text-center text-popover-foreground shadow-card duration-200 animate-in fade-in zoom-in-95 motion-reduce:animate-none"
        style={{ animationDelay: `${wait}ms` }}
      >
        <p className="label-caps text-muted-foreground">{t("game.duel.label")}</p>
        <div className="flex w-full items-start justify-center gap-3">
          <Fighter
            side={move.side}
            kind={battle.attacker}
            name={name(move.side, battle.attacker)}
            fell={battle.outcome !== "attacker"}
          />
          <span className="mt-5 label-caps text-muted-foreground">{t("game.duel.attacks")}</span>
          <Fighter
            side={defender}
            kind={battle.defender}
            name={name(defender, battle.defender)}
            fell={battle.outcome !== "defender"}
          />
        </div>
        <p className="font-display text-2xl leading-tight font-bold">
          {t(`game.duel.${duelResult(move, you)}`)}
        </p>
      </div>
    </div>
  );
}

function Fighter({
  side,
  kind,
  name,
  fell,
}: {
  side: Side;
  kind: PieceKind;
  name: string;
  fell: boolean;
}) {
  return (
    <div className="flex w-24 flex-col items-center gap-2">
      <PieceToken
        side={side}
        kind={kind}
        className={cn("size-14", fell && "opacity-40 grayscale")}
      />
      <span className={cn("text-sm font-medium", fell && "text-muted-foreground line-through")}>
        {name}
      </span>
    </div>
  );
}
