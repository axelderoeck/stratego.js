/** The two players. Side "a" created the game and sets up on the last four rows. */
export type Side = "a" | "b";

/** How many pieces of each kind a side gets; both sides get the same army. */
export type Army = Record<PieceKind, number>;

export type PieceKind =
  | "commander"
  | "general"
  | "colonel"
  | "major"
  | "captain"
  | "lieutenant"
  | "sergeant"
  | "sapper"
  | "scout"
  | "spy"
  | "mine"
  | "banner";

/** A board square, numbered row by row from 0. Row 0 is side b's back row. */
export type Square = number;

export interface Piece {
  side: Side;
  kind: PieceKind;
  /** Shown to the opponent since it fought. */
  revealed: boolean;
}

/** Every square of the field; null is empty (blocked squares always are). */
export type Board = (Piece | null)[];

export interface Placement {
  square: Square;
  kind: PieceKind;
}

export interface Step {
  from: Square;
  to: Square;
}

/** Who survives a fight: the attacker, the defender, or neither. */
export type Outcome = "attacker" | "defender" | "both";

export interface Battle {
  attacker: PieceKind;
  defender: PieceKind;
  outcome: Outcome;
}

export interface LastMove extends Step {
  side: Side;
  /** 1 for the first move of the game. */
  number: number;
  battle: Battle | null;
}

/** How a game ended; "time" means the side to move ran out of time. */
export type ResultReason = "banner" | "immobile" | "resign" | "stalemate" | "time";

export interface GameResult {
  /** null for a draw. */
  winner: Side | null;
  reason: ResultReason;
}

export interface GameState {
  board: Board;
  turn: Side;
  moveCount: number;
  lastMove: LastMove | null;
  /** The last three moves of each side, for the back-and-forth rule. */
  recent: Record<Side, Step[]>;
  /** Pieces each side has lost, in the order they fell. */
  fallen: Record<Side, PieceKind[]>;
  result: GameResult | null;
}
