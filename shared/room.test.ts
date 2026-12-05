import { describe, expect, it } from "vitest";
import { CLASSIC, DAY, legalTargets, randomFill, setupError } from "./engine/index.ts";
import type { Side } from "./engine/index.ts";
import { seeded } from "./engine/testing.ts";
import {
  act,
  addOpponent,
  deadlineIn,
  expire,
  newRoom,
  summaryOf,
  upgradeRoom,
  viewOf,
} from "./room.ts";
import type { Action, Room } from "./room.ts";

const ONLINE = { a: true, b: true };
const setupA = randomFill(CLASSIC, "a", [], seeded(1));
const setupB = randomFill(CLASSIC, "b", [], seeded(2));
// random() = 0.1 lets side a move first.
const random = () => 0.1;

const opened = (days = 3, now = 0) =>
  newRoom({ code: "ABCDE", seat: { token: "ta", name: "Ada" }, map: "meadow", days, now });

/** Both seats taken at `now`. */
const seated = (days = 3, now = 0) =>
  addOpponent(opened(days, now), { token: "tb", name: "Bo" }, now);

/** Apply an action that must go through. */
function must(room: Room, side: Side, action: Action, now: number) {
  const next = act(room, side, action, now, random);
  if (typeof next === "string") throw new Error(`refused: ${next}`);
  return next;
}

/** Both players ready at `now`, with side a to move. */
function battle(days = 3, now = 0) {
  const room = must(seated(days, now), "a", { t: "ready", setup: setupA }, now);
  return must(room, "b", { t: "ready", setup: setupB }, now);
}

/** The first legal move of the side to move. */
function firstMove(room: Room): Action {
  const game = room.game!;
  for (let from = 0; from < game.board.length; from++) {
    if (game.board[from]?.side !== game.turn) continue;
    const [to] = legalTargets(CLASSIC, game, from);
    if (to !== undefined) return { t: "move", from, to };
  }
  throw new Error("no legal move");
}

describe("the clock", () => {
  it("waits for an opponent", () => {
    const room = opened();
    expect(viewOf(room, "a", ONLINE).deadline).toBeNull();
    expect(expire(room, 100 * DAY)).toBe(room);
  });

  it("gives both players the time per move to set up", () => {
    expect(viewOf(seated(2, 500), "b", ONLINE)).toMatchObject({ days: 2, deadline: 500 + 2 * DAY });
  });

  it("starts over with every move", () => {
    let room = battle(3, 0);
    expect(deadlineIn(room)).toBe(3 * DAY);
    room = must(room, "a", firstMove(room), 2 * DAY);
    expect(viewOf(room, "b", ONLINE)).toMatchObject({ turn: "b", deadline: 5 * DAY });
  });

  it("gives the game away when the side to move runs out of time", () => {
    const room = battle(1, 0);
    expect(expire(room, DAY - 1)).toBe(room);
    const over = expire(room, DAY);
    expect(over.game?.result).toEqual({ winner: "b", reason: "time" });
    expect(viewOf(over, "a", ONLINE)).toMatchObject({ phase: "over", deadline: null });
    expect(act(over, "a", firstMove(room), DAY, random)).toBe("move");
  });

  it("stops when the game ends", () => {
    const room = must(battle(1, 0), "b", { t: "resign" }, 10);
    expect(deadlineIn(room)).toBeNull();
    expect(expire(room, 10 * DAY)).toBe(room);
  });

  it("sets up whoever is not ready when the time to set up runs out", () => {
    const room = must(seated(2, 0), "a", { t: "ready", setup: setupA }, DAY);
    const started = expire(room, 2 * DAY, seeded(5));
    expect(started.game).not.toBeNull();
    expect(started.previousSetups.a).toEqual(setupA);
    expect(setupError(CLASSIC, "b", started.previousSetups.b!)).toBeNull();
    // The battle started at the deadline, and the first move gets its own time.
    expect(deadlineIn(started)).toBe(4 * DAY);
  });

  it("uses the last setups when a rematch runs out of time to set up", () => {
    let room = must(battle(1, 0), "a", { t: "resign" }, 0);
    room = must(room, "a", { t: "rematch" }, 0);
    room = must(room, "b", { t: "rematch" }, DAY);
    expect(deadlineIn(room)).toBe(2 * DAY);
    expect(expire(room, 2 * DAY, random).previousSetups).toEqual({ a: setupA, b: setupB });
  });

  it("catches up on everything that ran out while nobody looked", () => {
    const over = expire(seated(1, 0), 5 * DAY, random);
    expect(over.game?.result).toEqual({ winner: "b", reason: "time" });
    expect(over.since).toBeNull();
  });
});

describe("summaryOf", () => {
  it("sums up the room for one player", () => {
    const room = must(seated(5, 0), "b", { t: "ready", setup: setupB }, 0);
    expect(summaryOf(room, "b")).toEqual({
      code: "ABCDE",
      map: "meadow",
      you: "b",
      phase: "setup",
      seats: {
        a: { name: "Ada", taken: true, ready: false, rematch: false },
        b: { name: "Bo", taken: true, ready: true, rematch: false },
      },
      turn: null,
      days: 5,
      deadline: 5 * DAY,
      result: null,
      updatedAt: 0,
    });
  });
});

describe("upgradeRoom", () => {
  it("gives games from before the clock the most time, from their next move on", () => {
    const { days: _days, since: _since, ...old } = battle(3, 0);
    const room = upgradeRoom({ ...old, v: 2 } as Room);
    expect(room).toMatchObject({ v: 3, days: 14, since: null });
    expect(deadlineIn(must(room, "a", firstMove(room), DAY))).toBe(15 * DAY);
  });
});
