import { Eraser, Shuffle, Undo2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ARMY, armySize, trayCounts } from "@shared/engine";
import type { Army, PieceKind, Placement, Side, Square } from "@shared/engine";
import { ConfirmButton } from "@/components/common/ConfirmButton";
import { PieceToken } from "@/components/game/PieceToken";
import { Button } from "@/components/ui/button";

export interface TrayActions {
  pick: (kind: PieceKind) => void;
  fill: () => void;
  /** Send the selected piece back to the tray. */
  remove: () => void;
  clear: () => void;
}

interface ArmyTrayProps {
  side: Side;
  /** The pieces of the game: kinds it leaves out are not in the tray. */
  army: Army;
  placements: Placement[];
  picked: PieceKind | null;
  selected: Square | null;
  actions: TrayActions;
}

/**
 * The pieces still to place, and the tools to fill, take back and clear. A
 * game's setup and the setup editor share it. It counts its columns from its
 * container, so put it in one (@container).
 */
export function ArmyTray({ side, army, placements, picked, selected, actions }: ArmyTrayProps) {
  const { t, i18n } = useTranslation();
  const left = trayCounts(placements, army);
  const done = placements.length === armySize(army);
  const ability = picked && i18n.exists(`abilities.${picked}`) ? t(`abilities.${picked}`) : null;

  return (
    <>
      <div
        role="group"
        aria-label={t("game.setup.tray")}
        className="grid grid-cols-3 gap-2 @xs:grid-cols-4 @xl:grid-cols-6"
      >
        {ARMY.filter(({ kind }) => army[kind] > 0).map(({ kind }) => (
          <button
            key={kind}
            type="button"
            aria-pressed={picked === kind}
            aria-label={`${t(`pieces.${kind}`)}, ${t("game.setup.left", { count: left[kind] })}`}
            disabled={left[kind] === 0}
            onClick={() => actions.pick(kind)}
            className="relative flex min-w-0 flex-col items-center gap-1.5 rounded-xl border bg-background px-1 pt-2.5 pb-2 text-xs transition-[background-color,box-shadow] outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/60 disabled:opacity-40 aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:ring-2 aria-pressed:ring-primary"
          >
            <PieceToken side={side} kind={kind} className="size-9" />
            <span className="w-full truncate text-center font-display text-[0.8125rem] font-semibold">
              {t(`pieces.${kind}`)}
            </span>
            <span className="absolute top-1 right-1.5 text-muted-foreground tabular-nums">
              {left[kind]}
            </span>
          </button>
        ))}
      </div>

      {picked && (
        <p className="text-sm" aria-live="polite">
          <span className="font-semibold">{t(`pieces.${picked}`)}</span>
          {ability && <span className="text-muted-foreground">. {ability}</span>}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" className="grow" onClick={actions.fill} disabled={done}>
          <Shuffle />
          {t("game.setup.random")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="grow"
          onClick={actions.remove}
          disabled={selected === null}
        >
          <Undo2 />
          {t("game.setup.remove")}
        </Button>
        <ConfirmButton
          variant="ghost"
          size="sm"
          className="grow"
          disabled={placements.length === 0}
          title={t("game.setup.clearTitle")}
          text={t("game.setup.clearText")}
          confirm={t("game.setup.clear")}
          onConfirm={actions.clear}
        >
          <Eraser />
          {t("game.setup.clear")}
        </ConfirmButton>
      </div>
    </>
  );
}
