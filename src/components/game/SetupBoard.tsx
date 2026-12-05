import { mapOf, otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { Board } from "@/components/game/Board";
import { setupActions, useSetup } from "@/stores/setup";
import { setupBoard } from "@shared/client/game";

/** The board while setting up: your zone to fill, the enemy zone in fog once they are ready. */
export function SetupBoard({ view }: { view: GameView }) {
  const draft = useSetup((state) => state.placements);
  const selected = useSetup((state) => state.selected);
  const locked = view.setup !== null;
  const enemyReady = view.seats[otherSide(view.you)].ready;
  const map = mapOf(view.map);
  const pieces = setupBoard(map.field, view.you, view.setup ?? draft, enemyReady);
  return (
    <Board
      map={map}
      viewer={view.you}
      pieces={pieces}
      zone={locked ? null : view.you}
      selected={locked ? null : selected}
      onSquare={locked ? undefined : setupActions.tap}
    />
  );
}
