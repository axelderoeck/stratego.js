import { useState } from "react";
import { FolderOpen, Grid3x3 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { placementsOf } from "@shared/client/templates";
import type { GameMap, Placement, Side } from "@shared/engine";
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

interface LoadTemplateProps {
  map: GameMap;
  side: Side;
  /** Pieces stand on the board already; loading replaces them. */
  replaces: boolean;
  onLoad: (placements: Placement[]) => void;
}

/** A button that opens the saved setups, to put one on the board in one go. */
export function LoadTemplate({ map, side, replaces, onLoad }: LoadTemplateProps) {
  const { t } = useTranslation();
  const templates = useTemplates((state) => state.templates);
  const [open, setOpen] = useState(false);
  const empty = templates.length === 0;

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
              {empty ? t("templates.loadEmpty") : t("templates.loadText")}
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
                      onLoad(placementsOf(map.field, side, template.kinds));
                      setOpen(false);
                    }}
                    className={cn(TILE, "w-full gap-3")}
                  >
                    <span className="w-full p-1">
                      <TemplatePreview kinds={template.kinds} side={side} mapStyle={map.style} />
                    </span>
                    <span className="w-full truncate font-semibold">{template.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <Link
            to="/setups"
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
