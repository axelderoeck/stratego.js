import { Flag } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ARMY, otherSide, tally } from "@shared/engine";
import type { PieceKind, Side } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { ConfirmButton } from "@/components/common/ConfirmButton";
import { Panel } from "@/components/common/Panel";
import { PieceToken } from "@/components/game/PieceToken";
import { ResultActions } from "@/components/game/ResultActions";
import { useSeatName } from "@/hooks/useSeatName";
import { connection } from "@/utils/connection";

/** Beside the board during and after the battle: losses, resign, rematch. */
export function BattlePanel({ view }: { view: GameView }) {
  const { t } = useTranslation();
  const enemy = otherSide(view.you);
  const name = useSeatName(view, enemy);

  return (
    <>
      {view.phase === "over" && (
        <Panel>
          <ResultActions view={view} />
        </Panel>
      )}
      <Panel title={t("game.battle.fallen")}>
        <Losses label={t("game.battle.enemyFallen")} side={enemy} kinds={view.fallen[enemy]} />
        <Losses label={t("game.battle.yourFallen")} side={view.you} kinds={view.fallen[view.you]} />
      </Panel>
      {view.phase === "battle" && (
        <ConfirmButton
          variant="destructive-outline"
          title={t("game.battle.resignTitle")}
          text={t("game.battle.resignText", { name })}
          confirm={t("game.battle.resign")}
          onConfirm={() => connection.send({ t: "resign" })}
        >
          <Flag />
          {t("game.battle.resign")}
        </ConfirmButton>
      )}
    </>
  );
}

function Losses({ label, side, kinds }: { label: string; side: Side; kinds: PieceKind[] }) {
  const { t } = useTranslation();
  const counts = tally(kinds);
  const lost = ARMY.filter(({ kind }) => counts[kind] > 0);
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold">{label}</h3>
      {lost.length ? (
        <ul className="flex flex-wrap gap-x-3 gap-y-2">
          {lost.map(({ kind }) => (
            <li key={kind} className="flex items-center gap-1">
              <PieceToken side={side} kind={kind} label={t(`pieces.${kind}`)} className="size-7" />
              <span className="text-sm text-muted-foreground tabular-nums">×{counts[kind]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{t("game.battle.noneFallen")}</p>
      )}
    </div>
  );
}
