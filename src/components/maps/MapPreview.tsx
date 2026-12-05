import type { CSSProperties } from "react";
import type { GameMap } from "@shared/engine";
import { Obstacles } from "@/components/maps/Obstacles";
import { cn } from "@/utils/cn";

/**
 * A map in miniature: its field, blocked areas and both setup zones. The
 * height comes from --preview-size on a parent; the width follows the rows.
 */
export function MapPreview({ map, className }: { map: GameMap; className?: string }) {
  return (
    <div
      className={cn("board map-preview", className)}
      data-map-style={map.style}
      data-obstacle={map.obstacle}
      style={{ "--rows": map.field.rows } as CSSProperties}
      aria-hidden="true"
    >
      <Obstacles map={map} />
    </div>
  );
}
