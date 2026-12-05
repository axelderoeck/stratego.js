import { mapOf, otherSide } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { Board } from "@/components/game/Board";
import { setupActions, useSetup } from "@/stores/setup";
import { gameField, setupBoard } from "@shared/client/game";

/** The board while setting up: your zone to fill, the enemy zone in fog once they are ready. */
export function SetupBoard({ view }: { view: GameView }) {
  const draft = useSetup((state) => state.placements);
  const selected = useSetup((state) => state.selected);
  const locked = view.setup !== null;
  const enemyReady = view.seats[otherSide(view.you)].ready;
  // The game's field: with a bigger army, the zones reach further.
  const map = { ...mapOf(view.map), field: gameField(view) };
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
