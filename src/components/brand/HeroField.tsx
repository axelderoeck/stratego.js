import { RANDOM_MAP, mapOf } from "@shared/engine";
import type { PieceKind, PieceView, Side } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import { useSettings } from "@/stores/settings";

const piece = (side: Side, kind: PieceKind | null): PieceView => ({
  side,
  kind,
  revealed: kind !== null,
});
const fog = () => piece("b", null);
const own = (kind: PieceKind) => piece("a", kind);

/** A corner of a battlefield for the home page: your army facing the fog. */
// prettier-ignore
const FIELD: (PieceView | null)[] = [
  fog(), fog(), null, fog(), fog(),
  null, fog(), piece("b", "scout"), fog(), null,
  own("captain"), null, null, own("scout"), own("sapper"),
  own("mine"), own("banner"), own("mine"), own("general"), own("commander"),
];

/** In the look of the map chosen for new games. */
export function HeroField() {
  const choice = useSettings((state) => state.map);
  const map = choice === RANDOM_MAP ? null : mapOf(choice);
  return (
    <div
      className="board board-mini mx-auto w-full max-w-sm"
      data-map-style={map?.style}
      aria-hidden="true"
    >
      {FIELD.map((item, index) => (
        <div key={index} className="cell">
          {item && (
            <span className="piece">
              <PieceToken side={item.side} kind={item.kind} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
