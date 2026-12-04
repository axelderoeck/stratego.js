import type { PieceKind, PieceView, Side } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";

const piece = (side: Side, kind: PieceKind | null, moved = false): PieceView => ({
  side,
  kind,
  revealed: kind !== null,
  moved,
});
const fog = (moved = false) => piece("b", null, moved);
const own = (kind: PieceKind) => piece("a", kind);

/** A corner of a battlefield for the home page: your army facing the fog. */
// prettier-ignore
const FIELD: (PieceView | null)[] = [
  fog(), fog(true), null, fog(), fog(),
  null, fog(), piece("b", "scout", true), fog(true), null,
  own("captain"), null, null, own("scout"), own("sapper"),
  own("mine"), own("banner"), own("mine"), own("general"), own("commander"),
];

export function HeroField() {
  return (
    <div className="board board-mini mx-auto w-full max-w-sm" aria-hidden="true">
      {FIELD.map((item, index) => (
        <div key={index} className="cell">
          {item && (
            <span className="piece">
              <PieceToken side={item.side} kind={item.kind} moved={item.moved} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
