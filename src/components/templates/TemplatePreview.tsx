import type { CSSProperties } from "react";
import type { TemplateKinds } from "@shared/client/templates";
import { COLS } from "@shared/engine";
import type { Side } from "@shared/engine";
import { PieceToken } from "@/components/game/PieceToken";
import { cn } from "@/utils/cn";

interface TemplatePreviewProps {
  kinds: TemplateKinds;
  side?: Side;
  /** The look of a map; the default field without one. */
  mapStyle?: string;
  className?: string;
}

/** A saved setup in miniature: the army's rows as the player sees them, front row on top. */
export function TemplatePreview({ kinds, side = "a", mapStyle, className }: TemplatePreviewProps) {
  return (
    <div
      className={cn("board board-preview", className)}
      data-map-style={mapStyle}
      style={{ "--rows": kinds.length / COLS } as CSSProperties}
      aria-hidden="true"
    >
      {kinds.map((kind, index) => (
        <div key={index} className="cell">
          {kind && (
            <span className="piece">
              <PieceToken side={side} kind={kind} />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
