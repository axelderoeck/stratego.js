import { randomInt, randomUUID } from "node:crypto";
import { CLASSIC_ARMY, DEFAULT_DAYS, DEFAULT_MAP } from "../shared/engine/index.ts";
import type { Army, Side } from "../shared/engine/index.ts";
import { BOT_SIDE, CODE_ALPHABET, CODE_LENGTH } from "../shared/protocol.ts";
import type {
  CreatedGame,
  ErrorCode,
  GameSummary,
  SummaryRequest,
  SummaryResponse,
} from "../shared/protocol.ts";
import { afterFight, botAction, botTurn } from "../shared/bot/turn.ts";
import { DEFAULT_COLOR } from "../shared/colors.ts";
import type { ArmyColor } from "../shared/colors.ts";
import { act, addOpponent, expire, newRoom, summaryOf, viewOf } from "../shared/room.ts";
import type { Action, Room } from "../shared/room.ts";
import type { RoomStore } from "./store.ts";

interface RoomsOptions {
  /** Picks who moves first, and the army of a player who ran out of time to set up. */
  random?: () => number;
  now?: () => number;
}

/** The seat a token belongs to. */
const sideOf = (room: Room, token: string | undefined) =>
  token ? (["a", "b"] as const).find((side) => room.seats[side]?.token === token) : undefined;

/**
 * Creates and runs rooms on top of the store. Every room is loaded with its
 * clock applied, so a game whose time ran out ends the next time anyone
 * looks at it; tick() does the same for the games people are watching.
 */
export class Rooms {
  private store: RoomStore;
  private random: () => number;
  private now: () => number;
  private listeners = new Set<(code: string) => void>();

  constructor(store: RoomStore, options: RoomsOptions = {}) {
    this.store = store;
    this.random = options.random ?? Math.random;
    this.now = options.now ?? Date.now;
  }

  /** Hear about every change to a room; returns a function that stops listening. */
  subscribe(listener: (code: string) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * A new room with the creator in seat a, and the computer in seat b when
   * `bot` is set; `map`, `days` and `army` must be valid.
   */
  create(
    name: string,
    map: string = DEFAULT_MAP,
    days: number = DEFAULT_DAYS,
    army: Army = CLASSIC_ARMY,
    bot = false,
    color: ArmyColor = DEFAULT_COLOR,
  ): CreatedGame {
    const code = this.newCode();
    const seat = { token: randomUUID(), name };
    this.save(newRoom({ code, seat, map, days, army, bot, color, now: this.now() }));
    return { code, side: "a", token: seat.token };
  }

  /** Take the free seat, or come back to your own with its token. */
  join(code: string, name: string, token?: string): CreatedGame | { error: ErrorCode } {
    const room = this.load(code);
    if (!room) return { error: "not-found" };
    const held = sideOf(room, token);
    if (held && token) {
      if (name && name !== room.seats[held]?.name) {
        this.save({ ...room, seats: { ...room.seats, [held]: { token, name } } });
      }
      return { code, side: held, token };
    }
    if (room.seats.b) return { error: "full" };
    const seat = { token: randomUUID(), name };
    this.save(addOpponent(room, seat, this.now()));
    return { code, side: "b", token: seat.token };
  }

  /** Apply an action; returns why it was refused, or null when it went through. */
  act(code: string, side: Side, action: Action): ErrorCode | null {
    const room = this.load(code);
    if (!room) return "not-found";
    const result = act(room, side, action, this.now(), this.random);
    if (typeof result === "string") return result;
    this.save(result);
    return null;
  }

  /**
   * Whether the computer has its part to play in this room: null when it has
   * not, "fight" right after a fight, "move" otherwise.
   */
  botWaiting(code: string) {
    const room = this.store.get(code);
    if (!room || !botTurn(room)) return null;
    return afterFight(room) ? "fight" : "move";
  }

  /** Let the computer play its part: a setup, a move or a rematch. */
  playBot(code: string) {
    const room = this.load(code);
    const action = room && botAction(room, this.random);
    if (!room || !action) return;
    const result = act(room, BOT_SIDE, action, this.now(), this.random);
    if (typeof result !== "string") this.save(result);
  }

  view(code: string, side: Side, online: Record<Side, boolean>) {
    const room = this.store.get(code);
    return room ? viewOf(room, side, online) : null;
  }

  /** The games these seats are in; a seat whose game is gone (or not theirs) is listed as gone. */
  summaries(seats: SummaryRequest["seats"]): SummaryResponse {
    const games: GameSummary[] = [];
    const gone: string[] = [];
    for (const { code, token } of seats) {
      const room = this.load(code);
      const side = room && sideOf(room, token);
      if (room && side) games.push(summaryOf(room, side));
      else gone.push(code);
    }
    return { games, gone };
  }

  /** Apply the clock to these rooms; listeners hear about the ones that changed. */
  tick(codes: Iterable<string>) {
    for (const code of codes) this.load(code);
  }

  /** The room with its clock applied; a change the clock made is saved. */
  private load(code: string): Room | null {
    const room = this.store.get(code);
    if (!room) return null;
    const current = expire(room, this.now(), this.random);
    return current === room ? room : this.save(current);
  }

  private save(room: Room) {
    const saved = { ...room, updatedAt: this.now() };
    this.store.save(saved);
    for (const listener of this.listeners) listener(saved.code);
    return saved;
  }

  private newCode() {
    for (;;) {
      const letters = Array.from(
        { length: CODE_LENGTH },
        () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
      );
      const code = letters.join("");
      if (!this.store.has(code)) return code;
    }
  }
}
