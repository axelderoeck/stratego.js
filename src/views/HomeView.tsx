import { useState, type FormEvent } from "react";
import { ArrowRight, BookOpen, Bot, LoaderCircle, Swords, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { parseGameCode } from "@shared/client/code";
import {
  CLASSIC_ARMY,
  DAYS_PER_MOVE,
  MAX_ARMY,
  RANDOM_MAP,
  armySize,
  isDays,
  mapOf,
} from "@shared/engine";
import { ARMY_COLORS } from "@shared/colors";
import type { ArmyColor } from "@shared/colors";
import { NAME_MAX } from "@shared/protocol";
import { ArmyPicker } from "@/components/army/ArmyPicker";
import { HeroField } from "@/components/brand/HeroField";
import { Panel } from "@/components/common/Panel";
import { SegmentedControl, type SegmentOption } from "@/components/common/SegmentedControl";
import { YourGames } from "@/components/home/YourGames";
import { MapPicker } from "@/components/maps/MapPicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSettings, type Opponent } from "@/stores/settings";
import { createGame } from "@/utils/api";
import { cn } from "@/utils/cn";
import { recentSeats, saveSeat } from "@/utils/seats";

const DAY_OPTIONS = DAYS_PER_MOVE.map((days) => ({ value: String(days), label: String(days) }));

export function HomeView() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const name = useSettings((state) => state.name);
  const setName = useSettings((state) => state.setName);
  const map = useSettings((state) => state.map);
  const setMap = useSettings((state) => state.setMap);
  const days = useSettings((state) => state.days);
  const setDays = useSettings((state) => state.setDays);
  const army = useSettings((state) => state.army) ?? CLASSIC_ARMY;
  const setArmy = useSettings((state) => state.setArmy);
  const opponent = useSettings((state) => state.opponent);
  const setOpponent = useSettings((state) => state.setOpponent);
  const color = useSettings((state) => state.color);
  const setColor = useSettings((state) => state.setColor);
  const bot = opponent === "bot";
  const random = map === RANDOM_MAP;
  const room = random ? MAX_ARMY : mapOf(map).capacity;
  const fits = armySize(army) <= room;
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  // On a phone, a returning player sees their games without scrolling past the picture.
  const [returning] = useState(() => recentSeats().length > 0);
  useDocumentTitle();
  const opponents: SegmentOption<Opponent>[] = [
    { value: "friend", label: t("home.opponents.friend"), icon: Users },
    { value: "bot", label: t("home.opponents.bot"), icon: Bot },
  ];
  const colors: SegmentOption<ArmyColor>[] = ARMY_COLORS.map((value) => ({
    value,
    label: t(`colors.${value}`),
    mark: <span className="token size-4 shrink-0" data-color={value} aria-hidden="true" />,
  }));

  async function start() {
    setCreating(true);
    try {
      const game = await createGame({ name: name.trim(), map, days, army, bot, color });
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
        <div className={cn("p-1.5", returning && "max-md:hidden")}>
          <HeroField />
        </div>
      </div>

      <YourGames />

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title={t("home.start")}>
          <SegmentedControl
            label={t("home.opponent")}
            hint={t(bot ? "home.botText" : "home.startText")}
            value={opponent}
            options={opponents}
            onChange={setOpponent}
          />
          {!bot && (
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
          )}
          <SegmentedControl
            label={t("home.color")}
            hint={t("home.colorHint")}
            value={color}
            options={colors}
            onChange={setColor}
          />
          <MapPicker value={map} pieces={armySize(army)} onChange={setMap} />
          <ArmyPicker army={army} room={room} random={random} onChange={setArmy} />
          {!bot && (
            <SegmentedControl
              label={t("home.days")}
              hint={t("home.daysHint")}
              value={String(days)}
              options={DAY_OPTIONS}
              onChange={(value) => {
                const next = Number(value);
                if (isDays(next)) setDays(next);
              }}
            />
          )}
          {!fits && (
            <p className="text-sm font-semibold text-destructive">
              {t("army.tooBig", { count: armySize(army) })}
            </p>
          )}
          <Button size="lg" onClick={start} disabled={creating || !fits}>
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
    </div>
  );
}
