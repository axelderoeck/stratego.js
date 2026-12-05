import {
  KINDS,
  col,
  fight,
  isMobile,
  neighbours,
  otherSide,
  row,
  targets,
} from "../engine/index.ts";
import type { Field, LastMove, PieceKind, Side, Square, Step } from "../engine/index.ts";
import type { GameView } from "../protocol.ts";

/*
 * The computer opponent plays one move ahead with rules of thumb: take what
 * it beats, keep away from what beats it, probe unknown pieces with cheap
 * ones and push forward. It sees what a player in its seat sees, and keeps in
 * mind which enemy pieces it saw move, like a careful player would.
 */

/** Roughly what a piece is worth to its side: what taking it gains. */
const VALUE: Record<PieceKind, number> = {
  commander: 50,
  general: 36,
  colonel: 24,
  major: 16,
  captain: 11,
  lieutenant: 8,
  sergeant: 6,
  sapper: 9,
  scout: 4,
  spy: 14,
  mine: 5,
  banner: 60,
};
/** A loss weighs more than a gain: the computer plays a little careful. */
const CAUTION = 1.3;
/** How much a stronger enemy piece next door counts. */
const THREAT = 0.7;
/** Per row toward the enemy, and per step closer to a piece it can take. */
const ADVANCE = 0.4;
const HUNT = 0.6;
/** Spread between moves that are about as good, so games go differently. */
const JITTER = 0.5;

/** What a piece the computer cannot see may be: kinds and their chances. */
type Odds = [PieceKind, number][];

/**
 * What the computer remembers after a move: the squares of the enemy pieces
 * it saw move. A piece that moved is never a mine or a banner.
 */
export function remember(moved: readonly Square[], move: LastMove, bot: Side): Square[] {
  const squares = new Set(moved);
  const outcome = move.battle?.outcome;
  if (move.side !== bot) {
    squares.delete(move.from);
    if (!outcome || outcome === "attacker") squares.add(move.to);
  } else if (outcome && outcome !== "defender") {
    squares.delete(move.to);
  }
  return [...squares];
}

/** The chances of what each hidden enemy piece is, from the pieces not seen yet. */
function oddsOf(view: GameView, board: NonNullable<GameView["board"]>, moved: Set<Square>) {
  const enemy = otherSide(view.you);
  const unseen = { ...view.army };
  for (const kind of view.fallen[enemy]) unseen[kind] -= 1;
  // Mines and banners hide among the pieces that never moved.
  let still = 0;
  board.forEach((piece, square) => {
    if (piece?.side !== enemy) return;
    if (piece.kind) unseen[piece.kind] -= 1;
    else if (!moved.has(square)) still += 1;
  });
  for (const kind of KINDS) unseen[kind] = Math.max(0, unseen[kind]);
  const fixed = unseen.mine + unseen.banner;
  const mobile = KINDS.filter((kind) => isMobile(kind) && unseen[kind] > 0);
  const mobileCount = mobile.reduce((sum, kind) => sum + unseen[kind], 0);

  return (square: Square): Odds => {
    const share = moved.has(square) || !still ? 0 : Math.min(1, fixed / still);
    const odds: Odds = [];
    for (const kind of ["mine", "banner"] as const) {
      if (share && unseen[kind]) odds.push([kind, (share * unseen[kind]) / fixed]);
    }
    for (const kind of mobile) odds.push([kind, ((1 - share) * unseen[kind]) / mobileCount]);
    return odds;
  };
}

/** What an attack is worth: the piece taken, less the piece lost. */
function attackValue(attacker: PieceKind, defender: PieceKind) {
  const outcome = fight(attacker, defender);
  if (outcome === "attacker") return VALUE[defender];
  const lost = CAUTION * VALUE[attacker];
  return outcome === "both" ? VALUE[defender] - lost : -lost;
}

const distance = (a: Square, b: Square) => Math.abs(col(a) - col(b)) + Math.abs(row(a) - row(b));

const clamp = (value: number) => Math.max(-2, Math.min(2, value));

/** The computer's move: the one that looks best, or null when it cannot move. */
export function chooseMove(
  field: Field,
  view: GameView,
  moved: readonly Square[],
  random = Math.random,
): Step | null {
  const board = view.board;
  if (!board) return null;
  const you = view.you;
  const oddsAt = oddsOf(view, board, new Set(moved));
  const known = (square: Square): Odds => {
    const kind = board[square]?.kind;
    return kind ? [[kind, 1]] : oddsAt(square);
  };
  const ahead = (square: Square) => (you === "b" ? row(square) : -row(square));

  /** What the next enemy move may cost a piece standing on this square. */
  function danger(square: Square, kind: PieceKind) {
    let worst = 0;
    for (const next of neighbours(field, square)) {
      if (!board![next] || board![next].side === you) continue;
      const chance = known(next).reduce(
        (sum, [enemy, p]) => (isMobile(enemy) && fight(enemy, kind) === "attacker" ? sum + p : sum),
        0,
      );
      worst = Math.max(worst, chance * VALUE[kind]);
    }
    return worst;
  }

  let best: Step | null = null;
  let bestScore = -Infinity;
  for (let from = 0; from < board.length; from++) {
    const kind = board[from]?.side === you ? board[from]?.kind : null;
    if (!kind) continue;
    const prey = board.flatMap((piece, square) =>
      piece && piece.side !== you && piece.kind && fight(kind, piece.kind) === "attacker"
        ? [square]
        : [],
    );
    const nearest = (square: Square) => Math.min(...prey.map((p) => distance(square, p)));
    for (const to of targets(field, board, from, view.recent)) {
      let score = ADVANCE * clamp(ahead(to) - ahead(from));
      if (board[to]) {
        score += known(to).reduce((sum, [enemy, p]) => sum + p * attackValue(kind, enemy), 0);
        // Finding out what a hidden piece is helps too, most of all with a cheap piece.
        if (!board[to].kind) score += Math.max(0, 4 - VALUE[kind] / 10);
      }
      if (prey.length) score += HUNT * clamp(nearest(from) - nearest(to));
      score += THREAT * (danger(from, kind) - danger(to, kind));
      score += random() * JITTER;
      if (score > bestScore) {
        bestScore = score;
        best = { from, to };
      }
    }
  }
  return best;
}
