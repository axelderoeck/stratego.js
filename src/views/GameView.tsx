import { useEffect } from "react";
import { WifiOff } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { Loading } from "@/components/common/Loading";
import { GameFailure } from "@/components/game/GameFailure";
import { GameScreen } from "@/components/game/GameScreen";
import { useGame } from "@/stores/game";
import { useSettings } from "@/stores/settings";
import { connection } from "@/utils/connection";

/** /play/:code: joins the game, or comes back to your seat in it. */
export function GameView() {
  const { t } = useTranslation();
  const code = (useParams().code ?? "").toUpperCase();
  const current = useGame((state) => state.code === code);
  const view = useGame((state) => state.view);
  const failure = useGame((state) => state.failure);
  const status = useGame((state) => state.status);

  useEffect(() => {
    connection.open(code, useSettings.getState().name);
    return () => connection.close();
  }, [code]);

  if (current && failure) return <GameFailure failure={failure} />;
  if (!current || !view) return <Loading text={t("game.connecting")} />;
  return (
    <>
      {status === "reconnecting" && (
        <div
          role="status"
          className="fixed top-[calc(var(--header-height)+0.75rem)] left-1/2 z-30 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border bg-popover px-4 py-2 text-sm font-medium shadow-card"
        >
          <WifiOff className="size-4" aria-hidden="true" />
          {t("game.reconnecting")}
        </div>
      )}
      <GameScreen view={view} />
    </>
  );
}
