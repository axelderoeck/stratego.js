import type {
  GameResult,
  LastMove,
  PieceKind,
  Placement,
  Side,
  Square,
  Step,
} from "./engine/types.ts";
import type { PieceView } from "./engine/view.ts";

/** Messages between the app and the game server, over one WebSocket on /ws. */

export const CODE_LENGTH = 5;
/** Room codes leave out letters that are easy to mix up (I, L, O, 0, 1). */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const NAME_MAX = 24;

export type Phase = "setup" | "battle" | "over";

export interface SeatView {
  name: string;
  /** Someone has taken this seat. */
  taken: boolean;
  connected: boolean;
  /** Setup submitted and waiting for the battle. */
  ready: boolean;
  /** Asked for a rematch after the game ended. */
  rematch: boolean;
}

/** Everything one player may know about the game. */
export interface GameView {
  code: string;
  /** The map id; mapOf() in shared/engine gives its field and look. */
  map: string;
  you: Side;
  phase: Phase;
  seats: Record<Side, SeatView>;
  /** The battlefield; null during setup, when each player arranges their own army. */
  board: (PieceView | null)[] | null;
  turn: Side | null;
  lastMove: LastMove | null;
  /** Your own last moves, for the back-and-forth rule. */
  recent: Step[];
  fallen: Record<Side, PieceKind[]>;
  result: GameResult | null;
  /** Your submitted setup while you are ready. */
  setup: Placement[] | null;
  /** Your setup from the previous game in this room, offered for a rematch. */
  previousSetup: Placement[] | null;
}

export type ClientMessage =
  | { t: "join"; code: string; name: string; token?: string }
  | { t: "ready"; setup: Placement[] }
  | { t: "unready" }
  | { t: "move"; from: Square; to: Square }
  | { t: "resign" }
  | { t: "rematch" }
  | { t: "ping" };

/** not-found and full end the visit; the others refuse a single action. */
export type ErrorCode = "not-found" | "full" | "invalid" | "setup" | "move";

export type ServerMessage =
  | { t: "hello"; version: string }
  | { t: "joined"; code: string; side: Side; token: string }
  | { t: "state"; view: GameView }
  | { t: "error"; code: ErrorCode }
  | { t: "pong" };

/** Body of POST /api/games. The map may be "random"; an unknown map becomes the default. */
export interface NewGame {
  name: string;
  map: string;
}

/** Answer to POST /api/games. */
export interface CreatedGame {
  code: string;
  side: Side;
  token: string;
}
