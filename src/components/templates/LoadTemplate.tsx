import { useState } from "react";
import { FolderOpen, Grid3x3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { armyOf, placementsOf } from "@shared/client/templates";
import { sameArmy } from "@shared/engine";
import type { Army, Field, Placement, Side } from "@shared/engine";
import { TILE } from "@/components/common/tile";
import { TemplatePreview } from "@/components/templates/TemplatePreview";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTemplates } from "@/stores/templates";
import { cn } from "@/utils/cn";
import { useFromHere } from "@/hooks/useBack";

interface LoadTemplateProps {
  /** The game's field: its zones fit the army. */
  field: Field;
  /** Only setups for this army can be loaded. */
  army: Army;
  /** The look of the map. */
  mapStyle: string;
  side: Side;
  /** Pieces stand on the board already; loading replaces them. */
  replaces: boolean;
  onLoad: (placements: Placement[]) => void;
}

/** A button that opens the saved setups, to put one on the board in one go. */
export function LoadTemplate({ field, army, mapStyle, side, replaces, onLoad }: LoadTemplateProps) {
  const { t } = useTranslation();
  const all = useTemplates((state) => state.templates);
  const [open, setOpen] = useState(false);
  const templates = all.filter((template) => sameArmy(armyOf(template.kinds), army));
  const empty = templates.length === 0;
  const from = useFromHere();

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="grow"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <FolderOpen />
        {t("templates.load")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("templates.loadTitle")}</DialogTitle>
            <DialogDescription>
              {empty
                ? t(all.length ? "templates.loadNone" : "templates.loadEmpty")
                : t("templates.loadText")}
              {!empty && replaces && ` ${t("templates.loadReplaces")}`}
            </DialogDescription>
          </DialogHeader>

          {!empty && (
            <ul className="grid gap-3 sm:grid-cols-2">
              {templates.map((template) => (
                <li key={template.id} className="flex">
                  <button
                    type="button"
                    onClick={() => {
                      onLoad(placementsOf(field, side, template.kinds));
                      setOpen(false);
                    }}
                    className={cn(TILE, "w-full gap-3")}
                  >
                    <span className="w-full p-1">
                      <TemplatePreview kinds={template.kinds} side={side} mapStyle={mapStyle} />
                    </span>
                    <span className="w-full truncate font-semibold">{template.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/setups"
            state={from}
            className={cn(
              buttonVariants({ variant: empty ? "outline" : "ghost" }),
              "justify-self-start",
            )}
          >
            <Grid3x3 />
            {t("templates.manage")}
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}
