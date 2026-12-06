import {
  CLASSIC_ARMY,
  DEFAULT_MAP,
  boardFor,
  deadlineOf,
  fieldFor,
  mapOf,
  play,
  randomFill,
  resign,
  setupError,
  startGame,
  timeOut,
} from "./engine/index.ts";
import type { Army, GameState, Placement, Side, Square } from "./engine/index.ts";
import { remember } from "./bot/play.ts";
import { DEFAULT_COLOR, colorsFor } from "./colors.ts";
import type { ArmyColor } from "./colors.ts";
import { BOT_SIDE } from "./protocol.ts";
import type {
  ClientMessage,
  ErrorCode,
  GameSummary,
  GameView,
  Phase,
  SeatView,
} from "./protocol.ts";

/*
 * A room is one game between two seats, as the server stores it: the setups,
 * the battle, the rematches and the clock. Everything here is pure, so any
 * client can run it too; the server adds storage, codes and tokens
 * (server/rooms.ts).
 */

/** Bump when the stored shape changes, and bring older rooms up to date in upgradeRoom. */
export const ROOM_VERSION = 6;

export interface Seat {
  /** Secret that lets this player come back to the seat. */
  token: string;
  name: string;
}

export interface Room {
  v: number;
  code: string;
  createdAt: number;
  updatedAt: number;
  /** The map the creator picked: the shape and look of the field. */
  map: string;
  /** Days each player gets per move, and for setting up. */
  days: number;
  /** The pieces each side gets, as the creator set them. */
  army: Army;
  /** The creator's army color; the other seat has the other one. */
  color: ArmyColor;
  /**
   * When the clock started (ms): the last move, the start of the battle, or
   * the start of the setup once both seats are taken. null while it stands
   * still: waiting for an opponent, or once the game is over.
   */
  since: number | null;
  seats: Partial<Record<Side, Seat>>;
  /** Setups submitted for the coming battle: a side with a setup is ready. */
  setups: Partial<Record<Side, Placement[]>>;
  /** The setups of the last battle, offered again for a rematch. */
  previousSetups: Partial<Record<Side, Placement[]>>;
  /** null while the players set up. */
  game: GameState | null;
  /** Sides that asked for a rematch. */
  rematch: Side[];
  /**
   * In a game against the computer: what it remembers, the squares of the
   * enemy pieces it saw move. null in a game between two players.
   */
  bot: { moved: Square[] } | null;
}

export type Action = Exclude<ClientMessage, { t: "join" } | { t: "ping" }>;

interface NewRoom {
  code: string;
  /** The creator, who takes seat a. */
  seat: Seat;
  map: string;
  days: number;
  /** The classic army when left out. */
  army?: Army;
  /** Play the computer: it takes seat b at once, and there is no clock. */
  bot?: boolean;
  /** The creator's army color; red when left out. */
  color?: ArmyColor;
  now: number;
}

/** A room with only its creator; the clock waits for an opponent. */
export function newRoom(game: NewRoom): Room {
  const { code, seat, map, days, army = CLASSIC_ARMY, bot = false, now } = game;
  const { color = DEFAULT_COLOR } = game;
  return {
    v: ROOM_VERSION,
    code,
    createdAt: now,
    updatedAt: now,
    map,
    days,
    army,
    color,
    since: null,
    // The computer's seat has no token, so nobody can take it.
    seats: bot ? { a: seat, b: { token: "", name: "" } } : { a: seat },
    setups: {},
    previousSetups: {},
    game: null,
    rematch: [],
    bot: bot ? { moved: [] } : null,
  };
}

/** The opponent takes seat b, and the time to set up starts. */
export const addOpponent = (room: Room, seat: Seat, now: number): Room => ({
  ...room,
  seats: { ...room.seats, b: seat },
  since: now,
});

/** Bring a room saved by an older version up to date. */
export function upgradeRoom(room: Room): Room {
  let next = room;
  // Version 1 had no maps: every game was on the classic field, now "meadow".
  if (next.v < 2) next = { ...next, v: 2, map: DEFAULT_MAP };
  // Version 2 had no clock: those games get the most time, from their next move on.
  if (next.v < 3) next = { ...next, v: 3, days: 14, since: null };
  // Version 3 had one army for every game.
  if (next.v < 4) next = { ...next, v: 4, army: CLASSIC_ARMY };
  // Version 4 had no computer opponent.
  if (next.v < 5) next = { ...next, v: 5, bot: null };
  // Version 5 had fixed colors: the creator's army was copper, now red.
  if (next.v < 6) next = { ...next, v: 6, color: DEFAULT_COLOR };
  return next;
}

/** The field the game is played on: the map's, with zones deep enough for the army. */
export const fieldOfRoom = (room: Room) => fieldFor(mapOf(room.map).field, room.army);

/** When the clock starts over: now, or never in a game against the computer. */
const clockFrom = (room: Room, now: number) => (room.bot ? null : now);

export const phaseOf = (room: Room): Phase =>
  !room.game ? "setup" : room.game.result ? "over" : "battle";

/** When time runs out for whoever has to act; null while the clock stands still. */
export const deadlineIn = (room: Room) =>
  room.since === null ? null : deadlineOf(room.since, room.days);

/**
 * Apply one player's action: the changed room, or why it was refused. Run
 * expire() first, so a player whose time ran out can no longer move.
 */
export function act(
  room: Room,
  side: Side,
  action: Action,
  now: number,
  random = Math.random,
): Room | ErrorCode {
  const phase = phaseOf(room);
  const field = fieldOfRoom(room);
  switch (action.t) {
    case "ready": {
      if (phase !== "setup") return "invalid";
      if (setupError(field, side, action.setup, room.army)) return "setup";
      const setups = { ...room.setups, [side]: action.setup };
      if (!setups.a || !setups.b) return { ...room, setups };
      return startBattle(room, { a: setups.a, b: setups.b }, now, random);
    }
    case "unready": {
      if (phase !== "setup") return "invalid";
      const { [side]: _dropped, ...setups } = room.setups;
      return { ...room, setups };
    }
    case "move": {
      if (phase !== "battle" || !room.game) return "move";
      const result = play(field, room.game, side, action.from, action.to);
      if ("error" in result) return "move";
      const { state } = result;
      const bot = room.bot && { moved: remember(room.bot.moved, state.lastMove!, BOT_SIDE) };
      return { ...room, game: state, since: state.result ? null : clockFrom(room, now), bot };
    }
    case "resign":
      if (phase !== "battle" || !room.game) return "invalid";
      return { ...room, game: resign(room.game, side), since: null };
    case "rematch": {
      if (phase !== "over") return "invalid";
      const rematch = room.rematch.includes(side) ? room.rematch : [...room.rematch, side];
      if (rematch.length < 2) return { ...room, rematch };
      return { ...room, rematch: [], setups: {}, game: null, since: clockFrom(room, now) };
    }
  }
}

/**
 * Apply the clock at `now`. When the time to set up ran out, whoever is not
 * ready gets their last setup (or a random one) and the battle starts at the
 * deadline. When a move ran out of time, the side to move loses.
 */
export function expire(room: Room, now: number, random = Math.random): Room {
  const deadline = deadlineIn(room);
  if (deadline === null || now < deadline) return room;
  if (room.game) return { ...room, game: timeOut(room.game), since: null };

  const field = fieldOfRoom(room);
  const setupOf = (side: Side) => {
    const own = room.setups[side] ?? room.previousSetups[side];
    if (own && !setupError(field, side, own, room.army)) return own;
    return randomFill(field, side, [], room.army, random);
  };
  const started = startBattle(room, { a: setupOf("a"), b: setupOf("b") }, deadline, random);
  // The first move had its own time since the deadline, which may be over too.
  return expire(started, now, random);
}

/** Both armies stand: the battle starts, and the clock of whoever moves first. */
function startBattle(
  room: Room,
  setups: Record<Side, Placement[]>,
  now: number,
  random: () => number,
): Room {
  const first: Side = random() < 0.5 ? "a" : "b";
  const game = startGame(fieldOfRoom(room), setups, first);
  const since = game.result ? null : clockFrom(room, now);
  const bot = room.bot && { moved: [] };
  return { ...room, setups: {}, previousSetups: setups, game, since, bot };
}

const seatOf = (room: Room, side: Side): Omit<SeatView, "connected"> => ({
  name: room.seats[side]?.name ?? "",
  taken: Boolean(room.seats[side]),
  ready: Boolean(room.setups[side]),
  rematch: room.rematch.includes(side),
});

const turnOf = (room: Room) => (phaseOf(room) === "battle" && room.game ? room.game.turn : null);

/** What one player may see of the room. */
export function viewOf(room: Room, you: Side, online: Record<Side, boolean>): GameView {
  const phase = phaseOf(room);
  const game = room.game;
  // The computer is always there.
  const connected = (side: Side) => online[side] || (side === BOT_SIDE && room.bot !== null);
  const seat = (side: Side): SeatView => ({ ...seatOf(room, side), connected: connected(side) });
  return {
    code: room.code,
    map: room.map,
    you,
    phase,
    seats: { a: seat("a"), b: seat("b") },
    board: game ? boardFor(game.board, you, phase === "over") : null,
    turn: turnOf(room),
    lastMove: game?.lastMove ?? null,
    recent: game?.recent[you] ?? [],
    fallen: game?.fallen ?? { a: [], b: [] },
    result: game?.result ?? null,
    setup: room.setups[you] ?? null,
    previousSetup: room.previousSetups[you] ?? null,
    days: room.days,
    deadline: deadlineIn(room),
    army: room.army,
    bot: room.bot !== null,
    colors: colorsFor(room.color),
  };
}

/** The room in short for one player's list of games. */
export function summaryOf(room: Room, you: Side): GameSummary {
  return {
    code: room.code,
    map: room.map,
    you,
    phase: phaseOf(room),
    seats: { a: seatOf(room, "a"), b: seatOf(room, "b") },
    turn: turnOf(room),
    days: room.days,
    deadline: deadlineIn(room),
    result: room.game?.result ?? null,
    updatedAt: room.updatedAt,
    bot: room.bot !== null,
  };
}
