import { useState } from "react";
import { FlagOff, Handshake, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { ResultActions } from "@/components/game/ResultActions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSeatName } from "@/hooks/useSeatName";
import { outcomeOf, reasonKey } from "@shared/client/game";

const ICONS = { victory: Trophy, defeat: FlagOff, draw: Handshake };

/** Opens once when the game ends. Closed, the result stays in the side panel. */
export function GameOverDialog({ view }: { view: GameView }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const name = useSeatName(view, otherSide(view.you));
  const outcome = outcomeOf(view) ?? "draw";
  const Icon = ICONS[outcome];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center">
          <span className="grid size-16 place-items-center rounded-2xl bg-accent text-primary">
            <Icon className="size-8" />
          </span>
          <DialogTitle className="text-4xl">{t(`game.over.${outcome}`)}</DialogTitle>
          {view.result && (
            <DialogDescription>{t(reasonKey(view.result, view.you), { name })}</DialogDescription>
          )}
        </DialogHeader>
        <ResultActions view={view} onViewBoard={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
