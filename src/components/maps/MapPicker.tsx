import { useId, useState } from "react";
import { Check, Shuffle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { COLS, MAPS, RANDOM_MAP, ZONE_ROWS, mapOf } from "@shared/engine";
import type { GameMap } from "@shared/engine";
import { TILE } from "@/components/common/tile";
import { MapPreview } from "@/components/maps/MapPreview";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/utils/cn";

const GROUPS = [
  { key: "classic", maps: MAPS.filter((map) => !map.special) },
  { key: "special", maps: MAPS.filter((map) => map.special) },
] as const;

/** The stand-in picture for a random map. */
function RandomPicture({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "grid size-(--preview-size) shrink-0 place-items-center rounded-md border-2 border-dashed bg-muted text-muted-foreground",
        className,
      )}
      aria-hidden="true"
    >
      <Shuffle className="size-1/3" />
    </div>
  );
}

/** What a map's tile and the home page say about it, besides its name. */
function useMapText() {
  const { t } = useTranslation();
  return (map: GameMap) => {
    const layout = t(`maps.layouts.${map.layout}`);
    if (map.field.rows === 10) return layout;
    return `${t("maps.size", { cols: COLS, rows: map.field.rows })} · ${layout}`;
  };
}

interface MapPickerProps {
  value: string;
  /** The pieces each side gets: maps without room for them cannot be picked. */
  pieces: number;
  onChange: (id: string) => void;
}

/** The map for a new game, and a dialog with every map to pick another. */
export function MapPicker({ value, pieces, onChange }: MapPickerProps) {
  const { t } = useTranslation();
  const describe = useMapText();
  const id = useId();
  const [open, setOpen] = useState(false);
  const random = value === RANDOM_MAP;
  const map = mapOf(value);
  const roomy = MAPS.filter((item) => item.capacity >= pieces).length;

  function choose(id: string) {
    onChange(id);
    setOpen(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-label`} className="text-sm leading-none font-medium">
        {t("maps.label")}
      </span>
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 rounded-xl border bg-background p-2 pr-3 text-left transition-colors outline-none [--preview-size:3.5rem] hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <span className="grid w-14 shrink-0 place-items-center p-1">
          {random ? <RandomPicture /> : <MapPreview map={map} />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">
            {random ? t("maps.random") : t(`maps.names.${map.id}`)}
          </span>
          <span className="text-sm text-muted-foreground">
            {random ? t("maps.randomText", { count: roomy }) : describe(map)}
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-primary">{t("maps.change")}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5 sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{t("maps.title")}</DialogTitle>
            <DialogDescription>
              {t("maps.text")}
              {pieces > ZONE_ROWS * COLS && ` ${t("maps.roomNeeded", { count: pieces })}`}
            </DialogDescription>
          </DialogHeader>

          <button
            type="button"
            aria-pressed={random}
            onClick={() => choose(RANDOM_MAP)}
            className={cn(TILE, "flex-row gap-3 text-left [--preview-size:3rem]")}
          >
            <RandomPicture />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">{t("maps.random")}</span>
              <span className="text-sm text-muted-foreground">
                {t("maps.randomText", { count: roomy })}
              </span>
            </span>
          </button>

          {GROUPS.map((group) => (
            <section key={group.key} className="flex flex-col gap-3">
              <div>
                <h3 className="label-caps text-muted-foreground">{t(`maps.${group.key}`)}</h3>
                <p className="text-sm text-muted-foreground">{t(`maps.${group.key}Text`)}</p>
              </div>
              <ul className="grid grid-cols-2 gap-3 [--preview-size:6.5rem] sm:grid-cols-3 md:grid-cols-4">
                {group.maps.map((item) => {
                  const chosen = !random && item.id === map.id;
                  return (
                    <li key={item.id} className="flex">
                      <button
                        type="button"
                        aria-pressed={chosen}
                        disabled={item.capacity < pieces}
                        onClick={() => choose(item.id)}
                        className={cn(TILE, "w-full")}
                      >
                        <span className="grid h-(--preview-size) place-items-center p-1">
                          <MapPreview map={item} />
                        </span>
                        <span className="font-semibold">{t(`maps.names.${item.id}`)}</span>
                        {item.special && (
                          <span className="text-xs text-muted-foreground">{describe(item)}</span>
                        )}
                        {item.capacity > ZONE_ROWS * COLS && (
                          <span className="text-xs font-semibold text-primary">
                            {t("maps.room", { count: item.capacity })}
                          </span>
                        )}
                        {chosen && (
                          <Check
                            className="absolute top-2 right-2 size-4 text-primary"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </DialogContent>
      </Dialog>
    </div>
  );
}
