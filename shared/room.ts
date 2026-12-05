import {
  DEFAULT_MAP,
  boardFor,
  mapOf,
  play,
  resign,
  setupError,
  startGame,
} from "./engine/index.ts";
import type { GameState, Placement, Side } from "./engine/index.ts";
import type { ClientMessage, ErrorCode, GameView, Phase, SeatView } from "./protocol.ts";

/*
 * A room is one game between two seats, as the server stores it: the setups,
 * the battle and the rematches. Everything here is pure, so any client can
 * run it too; the server adds storage, codes and tokens (server/rooms.ts).
 */

/** Bump when the stored shape changes, and bring older rooms up to date in upgradeRoom. */
export const ROOM_VERSION = 2;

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
  seats: Partial<Record<Side, Seat>>;
  /** Setups submitted for the coming battle: a side with a setup is ready. */
  setups: Partial<Record<Side, Placement[]>>;
  /** The setups of the last battle, offered again for a rematch. */
  previousSetups: Partial<Record<Side, Placement[]>>;
  /** null while the players set up. */
  game: GameState | null;
  /** Sides that asked for a rematch. */
  rematch: Side[];
}

export type Action = Exclude<ClientMessage, { t: "join" } | { t: "ping" }>;

/** Bring a room saved by an older version up to date. */
export function upgradeRoom(room: Room): Room {
  // Version 1 had no maps: every game was on the classic field, now "meadow".
  if (room.v < 2) return { ...room, v: 2, map: DEFAULT_MAP };
  return room;
}

export const phaseOf = (room: Room): Phase =>
  !room.game ? "setup" : room.game.result ? "over" : "battle";

/** Apply one player's action: the changed room, or why it was refused. */
export function act(
  room: Room,
  side: Side,
  action: Action,
  random = Math.random,
): Room | ErrorCode {
  const phase = phaseOf(room);
  const { field } = mapOf(room.map);
  switch (action.t) {
    case "ready": {
      if (phase !== "setup") return "invalid";
      if (setupError(field, side, action.setup)) return "setup";
      const setups = { ...room.setups, [side]: action.setup };
      if (!setups.a || !setups.b) return { ...room, setups };
      const first: Side = random() < 0.5 ? "a" : "b";
      const game = startGame(field, { a: setups.a, b: setups.b }, first);
      return { ...room, setups: {}, previousSetups: setups, game };
    }
    case "unready": {
      if (phase !== "setup") return "invalid";
      const { [side]: _dropped, ...setups } = room.setups;
      return { ...room, setups };
    }
    case "move": {
      if (phase !== "battle" || !room.game) return "move";
      const result = play(field, room.game, side, action.from, action.to);
      return "error" in result ? "move" : { ...room, game: result.state };
    }
    case "resign":
      if (phase !== "battle" || !room.game) return "invalid";
      return { ...room, game: resign(room.game, side) };
    case "rematch": {
      if (phase !== "over") return "invalid";
      const rematch = room.rematch.includes(side) ? room.rematch : [...room.rematch, side];
      if (rematch.length < 2) return { ...room, rematch };
      return { ...room, rematch: [], setups: {}, game: null };
    }
  }
}

/** What one player may see of the room. */
export function viewOf(room: Room, you: Side, online: Record<Side, boolean>): GameView {
  const phase = phaseOf(room);
  const game = room.game;
  const seat = (side: Side): SeatView => ({
    name: room.seats[side]?.name ?? "",
    taken: Boolean(room.seats[side]),
    connected: online[side],
    ready: Boolean(room.setups[side]),
    rematch: room.rematch.includes(side),
  });
  return {
    code: room.code,
    map: room.map,
    you,
    phase,
    seats: { a: seat("a"), b: seat("b") },
    board: game ? boardFor(game.board, you, phase === "over") : null,
    turn: phase === "battle" && game ? game.turn : null,
    lastMove: game?.lastMove ?? null,
    recent: game?.recent[you] ?? [],
    fallen: game?.fallen ?? { a: [], b: [] },
    result: game?.result ?? null,
    setup: room.setups[you] ?? null,
    previousSetup: room.previousSetups[you] ?? null,
  };
}
