import { describe, expect, it } from "vitest";
import { CLASSIC_ARMY, randomFill, tally, targets } from "../engine/index.ts";
import type { Army, Side } from "../engine/index.ts";
import { seeded } from "../engine/testing.ts";
import { act, fieldOfRoom, newRoom, viewOf } from "../room.ts";
import type { Action, Room } from "../room.ts";
import { afterFight, botAction, botTurn } from "./turn.ts";

const ONLINE = { a: true, b: false };

const botRoom = (map = "meadow", army: Army = CLASSIC_ARMY) =>
  newRoom({
    code: "BOTTY",
    seat: { token: "t", name: "Ada" },
    map,
    days: 3,
    army,
    bot: true,
    now: 0,
  });

function apply(room: Room, side: Side, action: Action | null, random: () => number) {
  const next = act(room, side, action!, 0, random);
  if (typeof next === "string") throw new Error(`refused: ${next}`);
  return next;
}

/** A player who moves any piece anywhere it may go. */
function randomMove(room: Room, random: () => number): Action {
  const { board, recent } = viewOf(room, "a", ONLINE);
  const field = fieldOfRoom(room);
  const moves = board!.flatMap((piece, from) =>
    piece?.side === "a" ? targets(field, board!, from, recent).map((to) => ({ from, to })) : [],
  );
  return { t: "move", ...moves[Math.floor(random() * moves.length)] };
}

/** Both sides set up: the computer, and a player with a random setup. */
function started(random: () => number, map?: string, army?: Army) {
  let room = botRoom(map, army);
  room = apply(room, "b", botAction(room, random), random);
  const setup = randomFill(fieldOfRoom(room), "a", [], room.army, random);
  return apply(room, "a", { t: "ready", setup }, random);
}

/** The next move: the computer's, or a random one for the player. */
function next(room: Room, random: () => number) {
  const action = botTurn(room) ? botAction(room, random) : randomMove(room, random);
  return apply(room, room.game!.turn, action, random);
}

/** The computer against a player who moves at random, for at most `moves` moves. */
function playOut(seed: number, map?: string, army?: Army, moves = 2000) {
  const random = seeded(seed);
  let room = started(random, map, army);
  for (let i = 0; i < moves && !room.game!.result; i++) room = next(room, random);
  return room;
}

describe("the computer", () => {
  it("takes its seat and sets up at once, in a game without a clock", () => {
    const room = botRoom();
    expect(botTurn(room)).toBe(true);
    const ready = apply(room, "b", botAction(room, seeded(1)), seeded(1));
    expect(ready.setups.b).toHaveLength(40);
    expect(botTurn(ready)).toBe(false);
    expect(viewOf(ready, "a", ONLINE)).toMatchObject({
      bot: true,
      deadline: null,
      seats: { b: { taken: true, connected: true } },
    });
  });

  it("beats a player who moves at random", () => {
    const games = [1, 2, 3, 4, 5, 6].map((seed) => playOut(seed));
    const won = games.filter((room) => room.game!.result?.winner === "b");
    expect(won.length).toBeGreaterThanOrEqual(5);
    expect(games.every((room) => room.since === null)).toBe(true);
  });

  it("plays any army on any map", () => {
    playOut(7, "glacierPass", { ...CLASSIC_ARMY, scout: 18 }, 300);
    const room = playOut(8, "meadow", { ...tally([]), general: 1, sapper: 2, scout: 3 }, 300);
    expect(room.bot!.moved.length + room.game!.moveCount).toBeGreaterThan(0);
  });

  it("knows when the last move was a fight, so the player can see it first", () => {
    const random = seeded(4);
    let room = started(random);
    expect(afterFight(room)).toBe(false);
    let fights = 0;
    for (let i = 0; i < 200 && !room.game!.result; i++) {
      room = next(room, random);
      const fought = room.game!.lastMove!.battle !== null;
      expect(afterFight(room)).toBe(fought && !room.game!.result);
      if (fought) fights++;
    }
    expect(fights).toBeGreaterThan(0);
  });

  it("agrees to a rematch and sets up again", () => {
    const random = seeded(9);
    let room = apply(started(random), "a", { t: "resign" }, random);
    room = apply(room, "a", { t: "rematch" }, random);
    expect(botTurn(room)).toBe(true);
    room = apply(room, "b", botAction(room, random), random);
    expect(room.game).toBeNull();
    expect(botAction(room, random)).toMatchObject({ t: "ready" });
  });
});
