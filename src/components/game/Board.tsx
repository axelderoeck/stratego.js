import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  LAKE_ORIGINS,
  SIZE,
  SQUARES,
  col,
  displayIndex,
  inZone,
  isLake,
  isOnBoard,
  row,
  squareName,
  toSquare,
} from "@shared/engine";
import type { PieceView, Side, Square } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import type { Arrival } from "@/utils/game";

const STEPS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

interface BoardProps {
  viewer: Side;
  pieces: readonly (PieceView | null)[];
  /** Tint this side's setup zone. */
  zone?: Side | null;
  selected?: Square | null;
  /** Where the selected piece may go. */
  targets?: readonly Square[];
  /** The squares of the last move. */
  trace?: readonly Square[];
  /** The move to animate: the piece on `to` slides in from `from`. */
  arrival?: Arrival | null;
  /** Leave out to make the board read-only. */
  onSquare?: (square: Square) => void;
}

/** The top-left corner of each lake, as the viewer sees the board. */
const lakeCorners = (viewer: Side) =>
  LAKE_ORIGINS.map((origin) =>
    Math.min(
      ...[origin, origin + 1, origin + SIZE, origin + SIZE + 1].map((s) => displayIndex(s, viewer)),
    ),
  );

/** How far the arriving piece starts from its new square, in squares. */
function slide({ from, to }: Arrival, viewer: Side): CSSProperties {
  const start = displayIndex(from, viewer);
  const end = displayIndex(to, viewer);
  return {
    "--from-x": `${(col(start) - col(end)) * 100}%`,
    "--from-y": `${(row(start) - row(end)) * 100}%`,
  } as CSSProperties;
}

/**
 * The battlefield, turned so the viewer's army is at the bottom. One square at
 * a time is in the tab order; the arrow keys move between squares.
 */
export function Board({
  viewer,
  pieces,
  zone = null,
  selected = null,
  targets = [],
  trace = [],
  arrival = null,
  onSquare,
}: BoardProps) {
  const { t } = useTranslation();
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const [focus, setFocus] = useState(() => displayIndex(SQUARES - SIZE, viewer));

  function label(square: Square) {
    const name = squareName(square);
    const piece = pieces[square];
    const parts = [
      !piece
        ? name
        : piece.side === viewer
          ? t("board.own", { square: name, piece: t(`pieces.${piece.kind}`) })
          : piece.kind
            ? t("board.enemyKnown", { square: name, piece: t(`pieces.${piece.kind}`) })
            : t(piece.moved ? "board.enemyMoved" : "board.enemy", { square: name }),
    ];
    if (square === selected) parts.push(t("board.selected"));
    if (targets.includes(square)) parts.push(t(piece ? "board.canAttack" : "board.canMove"));
    if (trace.includes(square)) parts.push(t("board.lastMove"));
    return parts.join(", ");
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const shown = displayIndex(focus, viewer);
    let x = col(shown);
    let y = row(shown);
    do {
      x += step[0];
      y += step[1];
    } while (isOnBoard(x, y) && isLake(displayIndex(toSquare(x, y), viewer)));
    if (!isOnBoard(x, y)) return;
    const next = displayIndex(toSquare(x, y), viewer);
    setFocus(next);
    cells.current[next]?.focus();
  }

  return (
    <div
      role="group"
      aria-label={t("board.label")}
      className="board"
      data-interactive={onSquare ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: SQUARES }, (_, shown) => {
        const square = displayIndex(shown, viewer);
        if (isLake(square)) return <div key={square} className="cell" aria-hidden="true" />;
        const piece = pieces[square];
        const name = squareName(square);
        const arriving = arrival?.to === square ? arrival : null;
        return (
          <button
            key={square}
            ref={(element) => {
              cells.current[square] = element;
            }}
            type="button"
            className="cell"
            tabIndex={square === focus ? 0 : -1}
            aria-label={label(square)}
            data-zone={zone && inZone(zone, square) ? "" : undefined}
            data-trace={trace.includes(square) ? "" : undefined}
            data-target={targets.includes(square) ? "" : undefined}
            data-occupied={piece ? "" : undefined}
            data-selected={square === selected ? "" : undefined}
            onFocus={() => setFocus(square)}
            onClick={() => onSquare?.(square)}
          >
            {piece && (
              <span
                key={arriving ? `move-${arriving.key}` : "still"}
                className="piece"
                data-arrive={arriving ? "" : undefined}
                style={arriving ? slide(arriving, viewer) : undefined}
              >
                <PieceToken side={piece.side} kind={piece.kind} moved={piece.moved} />
              </span>
            )}
            {col(shown) === 0 && (
              <span className="coord top-[4%] left-[5%]" aria-hidden="true">
                {name.slice(1)}
              </span>
            )}
            {row(shown) === SIZE - 1 && (
              <span className="coord right-[6%] bottom-[4%]" aria-hidden="true">
                {name[0]}
              </span>
            )}
          </button>
        );
      })}
      {lakeCorners(viewer).map((corner) => (
        <div
          key={corner}
          className="lake"
          style={{ left: `${col(corner) * 10}%`, top: `${row(corner) * 10}%` }}
          aria-hidden="true"
        >
          <span />
        </div>
      ))}
    </div>
  );
}
