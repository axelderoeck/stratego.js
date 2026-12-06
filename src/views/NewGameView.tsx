import { useState } from "react";
import { LoaderCircle, Swords } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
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
import { Panel } from "@/components/common/Panel";
import { SegmentedControl, type SegmentOption } from "@/components/common/SegmentedControl";
import { MapPicker } from "@/components/maps/MapPicker";
import { MenuScreen } from "@/components/menu/MenuScreen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSettings } from "@/stores/settings";
import { createGame } from "@/utils/api";
import { saveSeat } from "@/utils/seats";

const DAY_OPTIONS = DAYS_PER_MOVE.map((days) => ({ value: String(days), label: String(days) }));

/** Host a game for a friend. */
export function HostView() {
  return <NewGame bot={false} />;
}

/** Start a game against the computer. */
export function ComputerView() {
  return <NewGame bot />;
}

/** The rules of a new game, kept in the settings for next time, and the button that starts it. */
function NewGame({ bot }: { bot: boolean }) {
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
  const color = useSettings((state) => state.color);
  const setColor = useSettings((state) => state.setColor);
  const random = map === RANDOM_MAP;
  const room = random ? MAX_ARMY : mapOf(map).capacity;
  const fits = armySize(army) <= room;
  const [creating, setCreating] = useState(false);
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
      // The game takes this screen's place: back from it leads to the menu.
      navigate(`/play/${game.code}`, { replace: true });
    } catch {
      toast.error(t("home.createFailed"));
      setCreating(false);
    }
  }

  return (
    <MenuScreen
      title={t(bot ? "menu.computer.title" : "menu.host.title")}
      lead={t(bot ? "home.botText" : "home.startText")}
    >
      <Panel>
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
          {t(creating ? "home.creating" : bot ? "menu.computer.start" : "menu.host.create")}
        </Button>
      </Panel>
    </MenuScreen>
  );
}
