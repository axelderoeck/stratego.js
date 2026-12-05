import { useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, LoaderCircle, Swords } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { NAME_MAX } from "@shared/protocol";
import { HeroField } from "@/components/brand/HeroField";
import { Panel } from "@/components/common/Panel";
import { MapPicker } from "@/components/maps/MapPicker";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSettings } from "@/stores/settings";
import { createGame } from "@/utils/api";
import { parseGameCode } from "@/utils/code";
import { pickMap } from "@/utils/maps";
import { recentSeats, saveSeat } from "@/utils/seats";

export function HomeView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const name = useSettings((state) => state.name);
  const setName = useSettings((state) => state.setName);
  const map = useSettings((state) => state.map);
  const setMap = useSettings((state) => state.setMap);
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [seats] = useState(recentSeats);
  useDocumentTitle();

  async function start() {
    setCreating(true);
    try {
      const game = await createGame({ name: name.trim(), map: pickMap(map) });
      saveSeat(game);
      navigate(`/play/${game.code}`);
    } catch {
      toast.error(t("home.createFailed"));
      setCreating(false);
    }
  }

  function join(event: FormEvent) {
    event.preventDefault();
    const parsed = parseGameCode(code);
    if (parsed) navigate(`/play/${parsed}`);
    else setCodeError(true);
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10 py-8 sm:py-12">
      <div className="grid items-center gap-10 md:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col gap-5">
          <h1 className="font-display text-5xl leading-[0.95] font-bold sm:text-6xl">
            {t("home.title")}
          </h1>
          <p className="max-w-prose text-lg text-muted-foreground">{t("home.lead")}</p>
          <Link
            to="/rules"
            className="inline-flex w-fit items-center gap-2 rounded-md font-semibold text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/60"
          >
            <BookOpen className="size-5" aria-hidden="true" />
            {t("home.firstTime")}
          </Link>
        </div>
        <div className="p-1.5">
          <HeroField />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title={t("home.start")}>
          <p className="text-muted-foreground">{t("home.startText")}</p>
          <div className="flex flex-col gap-2">
            <Label htmlFor="player-name">{t("home.name")}</Label>
            <Input
              id="player-name"
              value={name}
              maxLength={NAME_MAX}
              autoComplete="nickname"
              placeholder={t("home.namePlaceholder")}
              aria-describedby="player-name-hint"
              onChange={(event) => setName(event.target.value)}
            />
            <p id="player-name-hint" className="text-sm text-muted-foreground">
              {t("home.nameHint")}
            </p>
          </div>
          <MapPicker value={map} onChange={setMap} />
          <Button size="lg" onClick={start} disabled={creating}>
            {creating ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
            ) : (
              <Swords />
            )}
            {t(creating ? "home.creating" : "home.create")}
          </Button>
        </Panel>

        <Panel title={t("home.join")}>
          <p className="text-muted-foreground">{t("home.joinText")}</p>
          <form onSubmit={join} noValidate className="flex flex-col gap-2">
            <Label htmlFor="game-code">{t("home.code")}</Label>
            <div className="flex gap-2">
              <Input
                id="game-code"
                value={code}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-invalid={codeError}
                aria-describedby={codeError ? "game-code-error" : undefined}
                className="font-display text-xl font-semibold tracking-[0.25em] uppercase"
                onChange={(event) => {
                  setCode(event.target.value);
                  setCodeError(false);
                }}
              />
              <Button type="submit" variant="outline" size="lg" className="h-11">
                {t("home.joinButton")}
                <ArrowRight />
              </Button>
            </div>
            {codeError && (
              <p id="game-code-error" className="text-sm font-medium text-destructive">
                {t("home.codeInvalid")}
              </p>
            )}
          </form>
        </Panel>
      </div>

      {seats.length > 0 && (
        <section aria-labelledby="recent-games" className="flex flex-col gap-3">
          <h2 id="recent-games" className="label-caps text-muted-foreground">
            {t("home.recent")}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {seats.map((seat) => (
              <li key={seat.code}>
                <Link to={`/play/${seat.code}`} className={buttonVariants({ variant: "outline" })}>
                  <span className="token size-4" data-side={seat.side} aria-hidden="true" />
                  {t("home.continue", { code: seat.code })}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
