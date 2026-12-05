import { useState, type FormEvent } from "react";
import { BookmarkPlus, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { freeName, kindsOf } from "@shared/client/templates";
import type { Army, Field, Placement, Side } from "@shared/engine";
import { TemplateNameField } from "@/components/templates/TemplateNameField";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useTemplates } from "@/stores/templates";

interface SaveTemplateProps {
  field: Field;
  army: Army;
  side: Side;
  placements: Placement[];
  size?: "sm" | "default";
}

/** A button that saves the army on the board as a setup, once all pieces stand. */
export function SaveTemplate({ field, army, side, placements, size = "sm" }: SaveTemplateProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [fallback, setFallback] = useState("");
  const kinds = kindsOf(field, side, placements, army);

  function start() {
    const names = useTemplates.getState().templates.map((template) => template.name);
    const suggested = freeName(names, (number) => t("templates.defaultName", { number }));
    setFallback(suggested);
    setName(suggested);
    setOpen(true);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!kinds) return;
    const saved = name.trim() || fallback;
    useTemplates.getState().save({ name: saved, kinds });
    toast.success(t("templates.saved", { name: saved }));
    setOpen(false);
  }

  return (
    <>
      <Button
        variant="outline"
        size={size}
        className="grow"
        disabled={!kinds}
        aria-haspopup="dialog"
        onClick={start}
      >
        <BookmarkPlus />
        {t("templates.saveThis")}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <form onSubmit={submit} className="flex flex-col gap-6">
            <DialogHeader>
              <DialogTitle>{t("templates.saveTitle")}</DialogTitle>
              <DialogDescription>{t("templates.saveText")}</DialogDescription>
            </DialogHeader>
            <TemplateNameField value={name} onChange={setName} />
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>{t("common.cancel")}</DialogClose>
              <Button type="submit">
                <Check />
                {t("templates.save")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
