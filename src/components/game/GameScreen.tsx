import type { CSSProperties } from "react";
import { Bot, Hourglass, MapIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { CLASSIC_ARMY, mapOf, otherSide, sameArmy } from "@shared/engine";
import { colorsFor } from "@shared/colors";
import type { GameView } from "@shared/protocol";
import { ArmyInfo } from "@/components/army/ArmyInfo";
import { BattleBoard } from "@/components/game/BattleBoard";
import { BattlePanel } from "@/components/game/BattlePanel";
import { FullscreenButton } from "@/components/game/FullscreenButton";
import { Headline } from "@/components/game/Headline";
import { InvitePanel } from "@/components/game/InvitePanel";
import { PlayerBar } from "@/components/game/PlayerBar";
import { SetupBoard } from "@/components/game/SetupBoard";
import { SetupPanel } from "@/components/game/SetupPanel";
import { Scenery } from "@/components/maps/Scenery";
import { ArmyColors } from "@/hooks/useArmyColors";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/**
 * One game, sized to the screen: the board between both players with the
 * panel below it on a phone, the board at full height with a column beside
 * it in landscape. The map's ground fills the page around it (.game-scene),
 * with scenery beside the field; everything with text sits on a card so it
 * reads on any map. The grid areas live in index.css (.game-layout).
 */
export function GameScreen({ view }: { view: GameView }) {
  const { t } = useTranslation();
  const enemy = otherSide(view.you);
  const map = mapOf(view.map);
  const setup = view.phase === "setup";
  const yourTurn = view.phase === "battle" && view.turn === view.you;
  useDocumentTitle(yourTurn ? t("game.headline.yourTurn") : t("game.code", { code: view.code }));

  return (
    // The game's own colors, also inside its dialogs.
    <ArmyColors value={colorsFor(view.colors.a)}>
      <div
        className="game-scene"
        data-map-style={map.style}
        data-obstacle={map.obstacle}
        style={{ "--rows": map.field.rows } as CSSProperties}
      >
        <div className="game-layout">
          <Scenery map={map} />
          <div className="flex min-w-0 flex-col gap-3 [grid-area:head]">
            <div className="flex items-start gap-3 rounded-2xl border bg-card p-3 shadow-card">
              <Headline view={view} className="min-w-0 flex-1" />
              <FullscreenButton />
            </div>
            {setup && !view.seats[enemy].taken && <InvitePanel code={view.code} />}
          </div>
          <PlayerBar view={view} side={enemy} className="[grid-area:enemy]" />
          <div className="game-board">
            {setup ? <SetupBoard view={view} /> : <BattleBoard view={view} />}
          </div>
          <PlayerBar view={view} side={view.you} className="[grid-area:you]" />
          <div className="@container flex min-w-0 flex-col gap-3 [grid-area:panel]">
            {setup ? <SetupPanel view={view} /> : <BattlePanel view={view} />}
            <div className="flex flex-col gap-2 rounded-xl border bg-card px-3 py-2.5 text-sm text-muted-foreground shadow-card">
              {setup && !view.setup && view.deadline !== null && <p>{t("game.setup.timeNote")}</p>}
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                <p className="flex items-center gap-2">
                  <MapIcon className="size-4 shrink-0" aria-hidden="true" />
                  {t("maps.playing", { name: t(`maps.names.${map.id}`) })}
                </p>
                {view.bot ? (
                  <p className="flex items-center gap-2">
                    <Bot className="size-4 shrink-0" aria-hidden="true" />
                    {t("bot.noClock")}
                  </p>
                ) : (
                  <p className="flex items-center gap-2">
                    <Hourglass className="size-4 shrink-0" aria-hidden="true" />
                    {t("time.perMove", { count: view.days })}
                  </p>
                )}
                {!sameArmy(view.army, CLASSIC_ARMY) && <ArmyInfo army={view.army} />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ArmyColors>
  );
}
