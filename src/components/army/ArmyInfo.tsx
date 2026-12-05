import { useState } from "react";
import { Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { armySize } from "@shared/engine";
import type { Army } from "@shared/engine";
import { ArmyTable } from "@/components/army/ArmyTable";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/** In a game with a custom army: what it holds, behind a button. */
export function ArmyInfo({ army }: { army: Army }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="-my-2 flex items-center gap-2 rounded-md py-2 text-left underline decoration-muted-foreground/50 underline-offset-4 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/60"
      >
        <Users className="size-4 shrink-0" aria-hidden="true" />
        {t("army.customCount", { count: armySize(army) })}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("army.gameTitle")}</DialogTitle>
            <DialogDescription>{t("army.gameText")}</DialogDescription>
          </DialogHeader>
          <ArmyTable army={army} />
        </DialogContent>
      </Dialog>
    </>
  );
}
