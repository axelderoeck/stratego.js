import { Check, Lock, Pencil } from "lucide-react";
import { useTranslation } from "react-i18next";
import { gameField } from "@shared/client/game";
import { armySize, mapOf } from "@shared/engine";
import type { Placement } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { Panel } from "@/components/common/Panel";
import { ArmyTray } from "@/components/game/ArmyTray";
import { LoadTemplate } from "@/components/templates/LoadTemplate";
import { SaveTemplate } from "@/components/templates/SaveTemplate";
import { Button } from "@/components/ui/button";
import { setupActions, useSetup } from "@/stores/setup";
import { connection } from "@/utils/connection";

/** Below or beside the setup board: the tray, or the note that you are ready. */
export function SetupPanel({ view }: { view: GameView }) {
  return view.setup ? <LockedPanel view={view} setup={view.setup} /> : <ArmyPanel view={view} />;
}

function LockedPanel({ view, setup }: { view: GameView; setup: Placement[] }) {
  const { t } = useTranslation();
  return (
    <Panel>
      <p className="flex items-start gap-3">
        <Lock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        {t("game.setup.readyNote")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          className="grow"
          onClick={() => connection.send({ t: "unready" })}
        >
          <Pencil />
          {t("game.setup.unready")}
        </Button>
        <SaveTemplate
          field={gameField(view)}
          army={view.army}
          side={view.you}
          placements={setup}
          size="default"
        />
      </div>
    </Panel>
  );
}

function ArmyPanel({ view }: { view: GameView }) {
  const { t } = useTranslation();
  const placements = useSetup((state) => state.placements);
  const picked = useSetup((state) => state.picked);
  const selected = useSetup((state) => state.selected);
  const side = useSetup((state) => state.side);
  const field = useSetup((state) => state.field);
  const army = useSetup((state) => state.army);
  const total = armySize(army);

  return (
    <Panel
      title={t("game.setup.tray")}
      aside={
        <span className="text-sm text-muted-foreground tabular-nums">
          {t("game.setup.placed", { count: placements.length, total })}
        </span>
      }
    >
      <ArmyTray
        side={side}
        army={army}
        placements={placements}
        picked={picked}
        selected={selected}
        actions={setupActions}
      />

      <div className="flex flex-wrap gap-2">
        <LoadTemplate
          field={field}
          army={army}
          mapStyle={mapOf(view.map).style}
          side={side}
          replaces={placements.length > 0}
          onLoad={setupActions.use}
        />
        <SaveTemplate field={field} army={army} side={side} placements={placements} />
      </div>

      <Button
        size="lg"
        disabled={placements.length !== total}
        onClick={() => connection.send({ t: "ready", setup: placements })}
      >
        <Check />
        {t("game.setup.ready")}
      </Button>
    </Panel>
  );
}
