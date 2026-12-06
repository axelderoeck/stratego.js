import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import {
  COLS,
  col,
  displayIndex,
  inZone,
  isBlocked,
  isOnField,
  row,
  squareCount,
  squareName,
  toSquare,
} from "@shared/engine";
import type { Field, GameMap, PieceView, Side, Square } from "@shared/engine";
import { Obstacles } from "@/components/maps/Obstacles";
import { PieceToken } from "@/components/game/PieceToken";
import { slideMs, type Arrival } from "@shared/client/game";

const STEPS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

interface BoardProps {
  /** The map: the field's shape and look. */
  map: GameMap;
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

/** Where the arriving piece starts, in squares from its new one, and how long it slides. */
function slide(field: Field, arrival: Arrival, viewer: Side): CSSProperties {
  const start = displayIndex(field, arrival.from, viewer);
  const end = displayIndex(field, arrival.to, viewer);
  return {
    "--from-x": `${(col(start) - col(end)) * 100}%`,
    "--from-y": `${(row(start) - row(end)) * 100}%`,
    "--slide": `${slideMs(arrival)}ms`,
  } as CSSProperties;
}

/**
 * The battlefield, turned so the viewer's army is at the bottom. One square at
 * a time is in the tab order; the arrow keys move between squares.
 */
export function Board({
  map,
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
  const { field } = map;
  const count = squareCount(field);
  const [focus, setFocus] = useState(() => displayIndex(field, count - COLS, viewer));

  function label(square: Square) {
    const name = squareName(field, square);
    const piece = pieces[square];
    const parts = [
      !piece
        ? name
        : piece.side === viewer
          ? t("board.own", { square: name, piece: t(`pieces.${piece.kind}`) })
          : piece.kind
            ? t("board.enemyKnown", { square: name, piece: t(`pieces.${piece.kind}`) })
            : t("board.enemy", { square: name }),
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
    const shown = displayIndex(field, focus, viewer);
    let x = col(shown);
    let y = row(shown);
    do {
      x += step[0];
      y += step[1];
    } while (
      isOnField(field, x, y) &&
      isBlocked(field, displayIndex(field, toSquare(x, y), viewer))
    );
    if (!isOnField(field, x, y)) return;
    const next = displayIndex(field, toSquare(x, y), viewer);
    setFocus(next);
    cells.current[next]?.focus();
  }

  return (
    <div
      role="group"
      aria-label={t("board.label")}
      className="board"
      data-map-style={map.style}
      data-obstacle={map.obstacle}
      style={{ "--rows": field.rows } as CSSProperties}
      data-interactive={onSquare ? "" : undefined}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: count }, (_, shown) => {
        const square = displayIndex(field, shown, viewer);
        if (isBlocked(field, square)) {
          return <div key={square} className="cell" aria-hidden="true" />;
        }
        const piece = pieces[square];
        const name = squareName(field, square);
        const arriving = arrival?.to === square ? arrival : null;
        const motion = arriving ? slide(field, arriving, viewer) : undefined;
        // The piece on the square slides in unless it is the defender that won.
        const slides = arriving && !arriving.attacker;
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
            data-zone={zone && inZone(field, zone, square) ? "" : undefined}
            data-trace={trace.includes(square) ? "" : undefined}
            data-target={targets.includes(square) ? "" : undefined}
            data-occupied={piece ? "" : undefined}
            data-selected={square === selected ? "" : undefined}
            onFocus={() => setFocus(square)}
            onClick={() => onSquare?.(square)}
          >
            {arriving?.defender && (
              <span key={`fell-${arriving.key}`} className="piece" data-fell="" style={motion}>
                <PieceToken side={arriving.defender.side} kind={arriving.defender.kind} />
              </span>
            )}
            {piece && (
              <span
                key={slides ? `move-${arriving.key}` : "still"}
                className="piece"
                data-arrive={slides ? "" : undefined}
                style={slides ? motion : undefined}
              >
                <PieceToken side={piece.side} kind={piece.kind} />
              </span>
            )}
            {arriving?.attacker && (
              <span
                key={`lost-${arriving.key}`}
                className="piece"
                data-arrive=""
                data-fell=""
                style={motion}
              >
                <PieceToken side={arriving.attacker.side} kind={arriving.attacker.kind} />
              </span>
            )}
            {col(shown) === 0 && (
              <span className="coord top-[4%] left-[5%]" aria-hidden="true">
                {name.slice(1)}
              </span>
            )}
            {row(shown) === field.rows - 1 && (
              <span className="coord right-[6%] bottom-[4%]" aria-hidden="true">
                {name[0]}
              </span>
            )}
          </button>
        );
      })}
      <Obstacles map={map} viewer={viewer} />
    </div>
  );
}
