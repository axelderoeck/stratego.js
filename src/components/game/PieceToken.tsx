import { Bomb, Crown, Flag, Footprints, Shovel, VenetianMask, type LucideIcon } from "lucide-react";
import { strength } from "@shared/engine";
import type { PieceKind, Side } from "@shared/engine";
import { FogMark } from "@/components/brand/marks";
import { cn } from "@/utils/cn";

/** Pieces drawn as a symbol instead of their rank. */
const SYMBOLS: Partial<Record<PieceKind, LucideIcon>> = {
  mine: Bomb,
  banner: Flag,
  spy: VenetianMask,
};

/** A small badge for a special ability, shown where the token is big enough. */
const BADGES: Partial<Record<PieceKind, LucideIcon>> = {
  commander: Crown,
  scout: Footprints,
  sapper: Shovel,
};

interface PieceTokenProps {
  side: Side;
  /** null for an enemy piece you cannot see. */
  kind: PieceKind | null;
  /** A hidden piece that has moved, so it is neither a mine nor the banner. */
  moved?: boolean;
  /** Accessible name. Leave it out when the surrounding control already names the piece. */
  label?: string;
  className?: string;
}

export function PieceToken({ side, kind, moved = false, label, className }: PieceTokenProps) {
  const Icon = kind ? SYMBOLS[kind] : undefined;
  const Badge = kind ? BADGES[kind] : undefined;
  return (
    <span
      className={cn("token", className)}
      data-side={side}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {!kind ? (
        <>
          <FogMark className="token-fog" />
          {moved && <span className="token-moved" />}
        </>
      ) : Icon ? (
        <Icon className="token-icon" strokeWidth={2.25} />
      ) : (
        <span className="token-rank">{strength(kind)}</span>
      )}
      {Badge && <Badge className="token-badge" strokeWidth={2.5} />}
    </span>
  );
}
