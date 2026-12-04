import { Check, Eraser, Lock, Pencil, Shuffle, Undo2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ARMY, ARMY_SIZE, trayCounts } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { ConfirmButton } from "@/components/common/ConfirmButton";
import { Panel } from "@/components/common/Panel";
import { PieceToken } from "@/components/game/PieceToken";
import { Button } from "@/components/ui/button";
import { setupActions, useSetup } from "@/stores/setup";
import { connection } from "@/utils/connection";

/** Below or beside the setup board: the tray, or the note that you are ready. */
export function SetupPanel({ view }: { view: GameView }) {
  return view.setup ? <LockedPanel /> : <ArmyPanel />;
}

function LockedPanel() {
  const { t } = useTranslation();
  return (
    <Panel>
      <p className="flex items-start gap-3">
        <Lock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        {t("game.setup.readyNote")}
      </p>
      <Button variant="outline" onClick={() => connection.send({ t: "unready" })}>
        <Pencil />
        {t("game.setup.unready")}
      </Button>
    </Panel>
  );
}

function ArmyPanel() {
  const { t, i18n } = useTranslation();
  const placements = useSetup((state) => state.placements);
  const picked = useSetup((state) => state.picked);
  const selected = useSetup((state) => state.selected);
  const side = useSetup((state) => state.side);
  const left = trayCounts(placements);
  const done = placements.length === ARMY_SIZE;
  const ability = picked && i18n.exists(`abilities.${picked}`) ? t(`abilities.${picked}`) : null;

  return (
    <Panel
      title={t("game.setup.tray")}
      aside={
        <span className="text-sm text-muted-foreground tabular-nums">
          {t("game.setup.placed", { count: placements.length, total: ARMY_SIZE })}
        </span>
      }
    >
      <div
        role="group"
        aria-label={t("game.setup.tray")}
        className="grid grid-cols-3 gap-2 @xs:grid-cols-4 @xl:grid-cols-6"
      >
        {ARMY.map(({ kind }) => (
          <button
            key={kind}
            type="button"
            aria-pressed={picked === kind}
            aria-label={`${t(`pieces.${kind}`)}, ${t("game.setup.left", { count: left[kind] })}`}
            disabled={left[kind] === 0}
            onClick={() => setupActions.pick(kind)}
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
        <Button
          variant="outline"
          size="sm"
          className="grow"
          onClick={setupActions.fill}
          disabled={done}
        >
          <Shuffle />
          {t("game.setup.random")}
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="grow"
          onClick={setupActions.remove}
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
          onConfirm={setupActions.clear}
        >
          <Eraser />
          {t("game.setup.clear")}
        </ConfirmButton>
      </div>

      <Button
        size="lg"
        disabled={!done}
        onClick={() => connection.send({ t: "ready", setup: placements })}
      >
        <Check />
        {t("game.setup.ready")}
      </Button>
    </Panel>
  );
}
