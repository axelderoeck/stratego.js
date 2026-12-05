import { randomInt, randomUUID } from "node:crypto";
import { DEFAULT_MAP } from "../shared/engine/index.ts";
import type { Side } from "../shared/engine/index.ts";
import { CODE_ALPHABET, CODE_LENGTH } from "../shared/protocol.ts";
import type { CreatedGame, ErrorCode } from "../shared/protocol.ts";
import { ROOM_VERSION, act, viewOf } from "../shared/room.ts";
import type { Action, Room } from "../shared/room.ts";
import type { RoomStore } from "./store.ts";

interface RoomsOptions {
  /** Picks who moves first. */
  random?: () => number;
  now?: () => number;
}

/** Creates and runs rooms on top of the store. */
export class Rooms {
  private store: RoomStore;
  private random: () => number;
  private now: () => number;

  constructor(store: RoomStore, options: RoomsOptions = {}) {
    this.store = store;
    this.random = options.random ?? Math.random;
    this.now = options.now ?? Date.now;
  }

  /** A new room with the creator in seat a; `map` must be a known map id. */
  create(name: string, map: string = DEFAULT_MAP): CreatedGame {
    const code = this.newCode();
    const token = randomUUID();
    const time = this.now();
    this.store.save({
      v: ROOM_VERSION,
      code,
      createdAt: time,
      updatedAt: time,
      map,
      seats: { a: { token, name } },
      setups: {},
      previousSetups: {},
      game: null,
      rematch: [],
    });
    return { code, side: "a", token };
  }

  /** Take the free seat, or come back to your own with its token. */
  join(code: string, name: string, token?: string): CreatedGame | { error: ErrorCode } {
    const room = this.store.get(code);
    if (!room) return { error: "not-found" };
    const held = (["a", "b"] as const).find((side) => token && room.seats[side]?.token === token);
    if (held && token) {
      if (name && name !== room.seats[held]?.name) {
        this.save({ ...room, seats: { ...room.seats, [held]: { token, name } } });
      }
      return { code, side: held, token };
    }
    if (room.seats.b) return { error: "full" };
    const seat = { token: randomUUID(), name };
    this.save({ ...room, seats: { ...room.seats, b: seat } });
    return { code, side: "b", token: seat.token };
  }

  /** Apply an action; returns why it was refused, or null when it went through. */
  act(code: string, side: Side, action: Action): ErrorCode | null {
    const room = this.store.get(code);
    if (!room) return "not-found";
    const result = act(room, side, action, this.random);
    if (typeof result === "string") return result;
    this.save(result);
    return null;
  }

  view(code: string, side: Side, online: Record<Side, boolean>) {
    const room = this.store.get(code);
    return room ? viewOf(room, side, online) : null;
  }

  private save(room: Room) {
    this.store.save({ ...room, updatedAt: this.now() });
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
