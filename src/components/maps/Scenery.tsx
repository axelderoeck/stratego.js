import type { CSSProperties } from "react";
import { MAPS } from "@shared/engine";
import type { GameMap } from "@shared/engine";
import scenery from "@/data/scenery.json";

type At = "start" | "end";

/** A feature on the ground beside the field, sized in percent of the field's width. */
interface Feature {
  /** Distance from the field (start) or from the column beside it (end). */
  x: number;
  /** From the top, in percent of the field's height. */
  y: number;
  w: number;
  h: number;
  /** Its outline, as a border radius. */
  shape: string;
}

const FEATURES = scenery as Record<At, Feature[]>;

/**
 * More of the map's own blocked areas on the ground beside the field: lakes,
 * groves, rocks, ice, lava or craters, drawn like the field's (.obstacle,
 * .scenery in index.css). Every map turns the arrangement its own way round.
 */
export function Scenery({ map }: { map: GameMap }) {
  const variant = MAPS.indexOf(map);
  const flip = variant % 2 === 1;
  const from: At[] = variant % 4 >= 2 ? ["end", "start"] : ["start", "end"];
  return (
    <div className="scenery" aria-hidden="true">
      {(["start", "end"] as const).map((at, side) => (
        <div key={at} className="scenery-side" data-at={at}>
          {FEATURES[from[side]].map((feature, i) => (
            <div key={i} className="obstacle" style={placed(feature, at, flip)}>
              <span style={{ borderRadius: feature.shape }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function placed({ x, y, w, h }: Feature, at: At, flip: boolean): CSSProperties {
  return {
    [at === "start" ? "right" : "left"]: `${x}cqi`,
    [flip ? "bottom" : "top"]: `${y}%`,
    width: `${w}cqi`,
    height: `${h}cqi`,
  };
}
