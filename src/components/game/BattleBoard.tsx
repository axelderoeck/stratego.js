import { useState } from "react";
import { mapOf, targets } from "@shared/engine";
import type { Square } from "@shared/engine";
import type { GameView } from "@shared/protocol";
import { Board } from "@/components/game/Board";
import { DuelOverlay } from "@/components/game/DuelOverlay";
import { GameOverDialog } from "@/components/game/GameOverDialog";
import { useGame } from "@/stores/game";
import { connection } from "@/utils/connection";
import { arrivalOf, slideMs } from "@shared/client/game";

/** The board during and after the battle. */
export function BattleBoard({ view }: { view: GameView }) {
  const seenMove = useGame((state) => state.seenMove);
  const baseMove = useGame((state) => state.baseMove);
  // A selection belongs to one position: once a move comes in, it is gone.
  const [pick, setPick] = useState<{ square: Square; move: number } | null>(null);

  const map = mapOf(view.map);
  const board = view.board ?? [];
  const last = view.lastMove;
  const moveNumber = last?.number ?? 0;
  const yourTurn = view.phase === "battle" && view.turn === view.you;
  const selected = yourTurn && pick?.move === moveNumber ? pick.square : null;
  const moves = selected === null ? [] : targets(map.field, board, selected, view.recent);
  const duel = last?.battle && last.number > seenMove ? last : null;
  const arrival = arrivalOf(last, baseMove);

  function onSquare(square: Square) {
    if (selected !== null && moves.includes(square)) {
      connection.send({ t: "move", from: selected, to: square });
      setPick(null);
      return;
    }
    // Any own piece can be selected, so a tap always shows something; one that cannot move gets no targets.
    const own = board[square]?.side === view.you && square !== selected;
    setPick(own ? { square, move: moveNumber } : null);
  }

  return (
    <div className="relative">
      <Board
        map={map}
        viewer={view.you}
        pieces={board}
        selected={selected}
        targets={moves}
        trace={last ? [last.from, last.to] : []}
        arrival={arrival}
        onSquare={yourTurn ? onSquare : undefined}
      />
      {duel && (
        <DuelOverlay
          key={duel.number}
          move={duel}
          you={view.you}
          wait={arrival ? slideMs(arrival) : 0}
        />
      )}
      {view.phase === "over" && !duel && <GameOverDialog view={view} />}
    </div>
  );
}
