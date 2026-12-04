import { useTranslation } from "react-i18next";
import { otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { BattleBoard } from "@/components/game/BattleBoard";
import { BattlePanel } from "@/components/game/BattlePanel";
import { Headline } from "@/components/game/Headline";
import { InvitePanel } from "@/components/game/InvitePanel";
import { PlayerBar } from "@/components/game/PlayerBar";
import { SetupBoard } from "@/components/game/SetupBoard";
import { SetupPanel } from "@/components/game/SetupPanel";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

/**
 * One game: the board between both players, with the headline and the panel
 * for the current phase beside it on a laptop and below it on a phone.
 */
export function GameScreen({ view }: { view: GameView }) {
  const { t } = useTranslation();
  const enemy = otherSide(view.you);
  const yourTurn = view.phase === "battle" && view.turn === view.you;
  useDocumentTitle(yourTurn ? t("game.headline.yourTurn") : t("game.code", { code: view.code }));

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-x-10 gap-y-4 py-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] lg:items-start lg:py-6">
      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-1">
        <Headline view={view} />
        {view.phase === "setup" && !view.seats[enemy].taken && <InvitePanel code={view.code} />}
      </div>

      <div className="mx-auto flex w-full max-w-[max(18rem,calc(100dvh-15rem))] flex-col gap-3 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <PlayerBar view={view} side={enemy} />
        <div className="p-1.5">
          {view.phase === "setup" ? <SetupBoard view={view} /> : <BattleBoard view={view} />}
        </div>
        <PlayerBar view={view} side={view.you} />
      </div>

      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-start-2">
        {view.phase === "setup" ? <SetupPanel view={view} /> : <BattlePanel view={view} />}
      </div>
    </div>
  );
}
