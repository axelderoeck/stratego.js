import type { CSSProperties } from "react";
import type { GameMap } from "@shared/engine";
import { Obstacles } from "@/components/maps/Obstacles";
import { useArmyColors } from "@/hooks/useArmyColors";
import { cn } from "@/utils/cn";

/**
 * A map in miniature: its field, blocked areas and both setup zones. The
 * height comes from --preview-size on a parent; the width follows the rows.
 */
export function MapPreview({ map, className }: { map: GameMap; className?: string }) {
  const colors = useArmyColors();
  const zones = {
    "--rows": map.field.rows,
    "--near": `var(--army-${colors.a})`,
    "--far": `var(--army-${colors.b})`,
  } as CSSProperties;
  return (
    <div
      className={cn("board map-preview", className)}
      data-map-style={map.style}
      data-obstacle={map.obstacle}
      style={zones}
      aria-hidden="true"
    >
      <Obstacles map={map} />
    </div>
  );
}
