import { useId, useState } from "react";
import { Check, Info, Minus, Plus, RotateCcw, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { ARMY, CLASSIC_ARMY, armyError, armySize, sameArmy } from "@shared/engine";
import type { Army, PieceKind } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ArmyPickerProps {
  army: Army;
  /** The most pieces each side has room for on the chosen map. */
  room: number;
  /** The map is picked at random, among the maps with room for the army. */
  random: boolean;
  onChange: (army: Army) => void;
}

/** The army for a new game, and a dialog to set how many pieces of each kind there are. */
export function ArmyPicker({ army, room, random, onChange }: ArmyPickerProps) {
  const { t } = useTranslation();
  const id = useId();
  // The army being changed in the dialog; null while it is closed.
  const [draft, setDraft] = useState<Army | null>(null);
  const classic = sameArmy(army, CLASSIC_ARMY);

  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-label`} className="text-sm leading-none font-medium">
        {t("army.label")}
      </span>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => setDraft(army)}
        className="flex items-center gap-3 rounded-xl border bg-background p-2 pr-3 text-left transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-md bg-muted">
          <PieceToken side="a" kind="banner" className="size-10" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{t(classic ? "army.classic" : "army.custom")}</span>
          <span className="text-sm text-muted-foreground">
            {t("army.size", { count: armySize(army) })}
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-primary">{t("army.change")}</span>
      </button>

      <Dialog open={draft !== null} onOpenChange={(open) => !open && setDraft(null)}>
        <DialogContent className="gap-5 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("army.title")}</DialogTitle>
            <DialogDescription>{t("army.text")}</DialogDescription>
          </DialogHeader>
          {draft && <ArmyEditor army={draft} room={room} random={random} onChange={setDraft} />}
          <DialogFooter>
            <Button
              variant="outline"
              disabled={!draft || sameArmy(draft, CLASSIC_ARMY)}
              onClick={() => setDraft(CLASSIC_ARMY)}
            >
              <RotateCcw />
              {t("army.reset")}
            </Button>
            <Button
              disabled={!draft || armyError(draft, room) !== null}
              onClick={() => {
                if (draft) onChange(draft);
                setDraft(null);
              }}
            >
              <Check />
              {t("army.done")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** A stepper per kind, the total against the room on the map, and what the army means. */
function ArmyEditor({ army, room, random, onChange }: ArmyPickerProps) {
  const { t } = useTranslation();
  const size = armySize(army);
  const error = armyError(army, room);
  const change = (kind: PieceKind, by: number) => onChange({ ...army, [kind]: army[kind] + by });

  const notes = [
    error === "immobile" && { warn: true, text: t("army.immobile") },
    error === "size" && { warn: true, text: t("army.tooBig", { count: size }) },
    army.banner === 0 && { warn: false, text: t("army.noBanner") },
    army.banner > 1 && { warn: false, text: t("army.banners") },
    { warn: false, text: t(random ? "army.roomRandom" : "army.room", { count: room }) },
  ].filter((note) => note !== false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3 border-b pb-2">
        <h3 className="label-caps text-muted-foreground">{t("army.pieces")}</h3>
        <span className="text-sm font-semibold tabular-nums" aria-live="polite">
          {t("army.total", { count: size, room })}
        </span>
      </div>
      <ul className="flex flex-col">
        {ARMY.map(({ kind, strength }) => {
          const piece = t(`pieces.${kind}`);
          return (
            <li key={kind} className="flex items-center gap-3 py-1.5">
              <PieceToken side="a" kind={kind} className="size-9 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{piece}</span>
                {strength > 0 && (
                  <span className="text-sm text-muted-foreground">
                    {t("army.rank", { strength })}
                  </span>
                )}
              </span>
              <div role="group" aria-label={piece} className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("army.fewer", { piece })}
                  disabled={army[kind] === 0}
                  onClick={() => change(kind, -1)}
                >
                  <Minus />
                </Button>
                <output className="w-8 text-center font-display text-lg font-semibold tabular-nums">
                  {army[kind]}
                </output>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("army.more", { piece })}
                  disabled={size >= room}
                  onClick={() => change(kind, 1)}
                >
                  <Plus />
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <ul className="flex flex-col gap-2 text-sm" aria-live="polite">
        {notes.map(({ warn, text }) => (
          <li
            key={text}
            className={warn ? "flex gap-2 font-semibold text-destructive" : "flex gap-2"}
          >
            {warn ? (
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            )}
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
