import { COLS, shownArea } from "@shared/engine";
import type { GameMap, Side } from "@shared/engine";

/** The blocked areas of a map, drawn over the field as the viewer sees it. */
export function Obstacles({ map, viewer = "a" }: { map: GameMap; viewer?: Side }) {
  const { rows } = map.field;
  return map.areas.map((area) => {
    const shown = shownArea(map.field, area, viewer);
    return (
      <div
        key={`${area.x}-${area.y}`}
        className="obstacle"
        style={{
          left: `${(shown.x / COLS) * 100}%`,
          top: `${(shown.y / rows) * 100}%`,
          width: `${(shown.width / COLS) * 100}%`,
          height: `${(shown.height / rows) * 100}%`,
        }}
        aria-hidden="true"
      >
        <span />
      </div>
    );
  });
}
