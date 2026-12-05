import type { CSSProperties } from "react";
import { ZONE_ROWS } from "@shared/engine";
import type { PieceKind, Side } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import { cn } from "@/utils/cn";

interface TemplatePreviewProps {
  kinds: readonly PieceKind[];
  side?: Side;
  /** The look of a map; the default field without one. */
  mapStyle?: string;
  className?: string;
}

/** A saved setup in miniature: the four rows as the player sees them, front row on top. */
export function TemplatePreview({ kinds, side = "a", mapStyle, className }: TemplatePreviewProps) {
  return (
    <div
      className={cn("board board-preview", className)}
      data-map-style={mapStyle}
      style={{ "--rows": ZONE_ROWS } as CSSProperties}
      aria-hidden="true"
    >
      {kinds.map((kind, index) => (
        <div key={index} className="cell">
          <span className="piece">
            <PieceToken side={side} kind={kind} />
          </span>
        </div>
      ))}
    </div>
  );
}
