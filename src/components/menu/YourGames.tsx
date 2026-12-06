import { useState } from "react";
import { Bot, ChevronRight, Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { needsYou, rematchAsked, statusOf } from "@shared/client/summary";
import { mapOf, otherSide } from "@shared/engine";
import type { GameSummary } from "@shared/protocol";
import { Panel } from "@/components/common/Panel";
import { TimeLeft } from "@/components/common/TimeLeft";
import { MapPreview } from "@/components/maps/MapPreview";
import { Button, buttonVariants } from "@/components/ui/button";
import { useFromHere } from "@/hooks/useBack";
import type { useYourGames } from "@/hooks/useYourGames";
import { cn } from "@/utils/cn";

/** Finished games shown before "show more". */
const FINISHED_SHOWN = 3;

const ROW =
  "flex min-h-16 items-center gap-3 rounded-xl border bg-card p-2 pr-3 shadow-card transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/60";

const LIST = "grid gap-2 sm:grid-cols-2";

/** The games on this device: whose turn it is and how long is left, the most urgent first. */
export function YourGames({ seats, games, failed }: ReturnType<typeof useYourGames>) {
  const { t } = useTranslation();
  const [showAll, setShowAll] = useState(false);
  if (seats.length === 0) return <NoGames />;
  if (!games) {
    return failed ? (
      <Fallback codes={seats.map((seat) => seat.code)} />
    ) : (
      <div role="status">
        <span className="sr-only">{t("home.games.loading")}</span>
        <ul className={LIST} aria-hidden="true">
          {seats.slice(0, 4).map((seat) => (
            <li
              key={seat.code}
              className="h-16 animate-pulse rounded-xl bg-muted motion-reduce:animate-none"
            />
          ))}
        </ul>
      </div>
    );
  }

  const finished = games.filter((game) => game.phase === "over");
  const shown = games.filter(
    (game) => showAll || game.phase !== "over" || finished.indexOf(game) < FINISHED_SHOWN,
  );
  const hidden = games.length - shown.length;

  return (
    <div className="flex flex-col gap-3">
      <ul className={LIST}>
        {shown.map((game) => (
          <GameRow key={game.code} game={game} />
        ))}
      </ul>
      {hidden > 0 && (
        <Button variant="ghost" className="self-start" onClick={() => setShowAll(true)}>
          {t("home.games.more", { count: hidden })}
        </Button>
      )}
    </div>
  );
}

/** Reached without a game on this device: where to start one. */
function NoGames() {
  const { t } = useTranslation();
  return (
    <Panel>
      <p className="text-muted-foreground">{t("menu.games.empty")}</p>
      <div className="flex flex-wrap gap-2">
        <Link to="/online" className={buttonVariants({ variant: "outline" })}>
          <Globe />
          {t("menu.online.title")}
        </Link>
        <Link to="/computer" className={buttonVariants({ variant: "outline" })}>
          <Bot />
          {t("menu.computer.title")}
        </Link>
      </div>
    </Panel>
  );
}

function GameRow({ game }: { game: GameSummary }) {
  const { t } = useTranslation();
  const opponent = game.seats[otherSide(game.you)];
  const urgent = needsYou(game);
  const from = useFromHere();
  const name = game.bot
    ? t("bot.name")
    : opponent.taken
      ? opponent.name || t("game.opponent")
      : t("home.games.open");

  return (
    <li>
      <Link
        to={`/play/${game.code}`}
        state={from}
        className={cn(ROW, urgent && "border-primary ring-1 ring-primary")}
      >
        <span className="grid w-12 shrink-0 place-items-center [--preview-size:2.75rem]">
          <MapPreview map={mapOf(game.map)} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{name}</span>
          <span
            className={cn(
              "text-sm",
              urgent ? "font-semibold text-primary" : "text-muted-foreground",
            )}
          >
            {t(`home.games.status.${statusOf(game)}`)}
            {rematchAsked(game) && ` · ${t("home.games.rematch")}`}
          </span>
        </span>
        {game.deadline !== null && (
          <TimeLeft
            deadline={game.deadline}
            days={game.days}
            yours={urgent}
            className="text-sm text-muted-foreground"
          />
        )}
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      </Link>
    </li>
  );
}

/** Without the server, the games can still be opened by code. */
function Fallback({ codes }: { codes: string[] }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="text-sm text-muted-foreground">{t("home.games.failed")}</p>
      <ul className="flex flex-wrap gap-2">
        {codes.map((code) => (
          <li key={code}>
            <Link to={`/play/${code}`} className={buttonVariants({ variant: "outline" })}>
              {t("home.continue", { code })}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
