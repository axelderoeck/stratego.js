import type {
  Army,
  GameResult,
  LastMove,
  PieceKind,
  Placement,
  Side,
  Square,
  Step,
} from "./engine/types.ts";
import type { PieceView } from "./engine/view.ts";
import type { ArmyColor } from "./colors.ts";

/** Messages between the app and the game server, over one WebSocket on /ws. */

export const CODE_LENGTH = 5;
/** Room codes leave out letters that are easy to mix up (I, L, O, 0, 1). */
export const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const NAME_MAX = 24;
/** In a game against the computer, the computer holds seat b. */
export const BOT_SIDE: Side = "b";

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
  /** Days each player gets per move, and for setting up. */
  days: number;
  /**
   * When time runs out (ms) for whoever has to act: the side to move, or
   * during setup everyone who is not ready. null while the clock stands still.
   */
  deadline: number | null;
  /** The pieces each side has: the classic army unless the creator changed it. */
  army: Army;
  /** Seat b is the computer. Such a game has no clock. */
  bot: boolean;
  /** The color of each side's army; the creator picked theirs. */
  colors: Record<Side, ArmyColor>;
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
  /** Days per move, one of DAYS_PER_MOVE; DEFAULT_DAYS when missing or unknown. */
  days?: number;
  /**
   * The pieces each side gets. The classic army when missing, or when it
   * cannot play on the map; a random map is one it fits.
   */
  army?: Army;
  /** Play the computer, which takes seat b at once. */
  bot?: boolean;
  /** The creator's army color; red when missing or unknown. */
  color?: ArmyColor;
}

/** Answer to POST /api/games. */
export interface CreatedGame {
  code: string;
  side: Side;
  token: string;
}

/** One of your games, as a list of games shows it. */
export interface GameSummary {
  code: string;
  map: string;
  you: Side;
  phase: Phase;
  seats: Record<Side, Omit<SeatView, "connected">>;
  turn: Side | null;
  days: number;
  deadline: number | null;
  result: GameResult | null;
  /** Last change, in ms. */
  updatedAt: number;
  /** Seat b is the computer. */
  bot: boolean;
}

/** Body of POST /api/games/summaries: the seats a device holds. */
export interface SummaryRequest {
  seats: { code: string; token: string }[];
}

/** Answer to POST /api/games/summaries. */
export interface SummaryResponse {
  games: GameSummary[];
  /** Codes of games that are gone or no longer hold that seat: forget them. */
  gone: string[];
}
