import { describe, expect, it } from "vitest";
import { CLASSIC, mapOf, randomFill, targets } from "../shared/engine/index.ts";
import { seeded } from "../shared/engine/testing.ts";
import type { GameView } from "../shared/protocol.ts";
import { openDatabase } from "./db.ts";
import { Rooms } from "./rooms.ts";
import { RoomStore } from "./store.ts";

const ONLINE = { a: true, b: true };
const setupA = randomFill(CLASSIC, "a", [], seeded(1));
const setupB = randomFill(CLASSIC, "b", [], seeded(2));

function makeRooms(now = () => 1_000) {
  const db = openDatabase(":memory:");
  const store = new RoomStore(db);
  // random() = 0.1 lets side a move first.
  return { db, store, rooms: new Rooms(store, { random: () => 0.1, now }) };
}

function battle() {
  const made = makeRooms();
  const { code } = made.rooms.create("Ada");
  made.rooms.join(code, "Bo");
  made.rooms.act(code, "a", { t: "ready", setup: setupA });
  made.rooms.act(code, "b", { t: "ready", setup: setupB });
  return { ...made, code };
}

/** The first legal move for the viewer, worked out from their own view. */
function firstMove(view: GameView) {
  const board = view.board!;
  for (let from = 0; from < board.length; from++) {
    if (board[from]?.side !== view.you) continue;
    const [to] = targets(mapOf(view.map).field, board, from, view.recent);
    if (to !== undefined) return { from, to };
  }
  throw new Error("no legal move");
}

describe("Rooms", () => {
  it("creates a room with a short code and gives the creator side a", () => {
    const { rooms } = makeRooms();
    const created = rooms.create("Ada");
    expect(created.code).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
    expect(created.side).toBe("a");
    expect(created.token).toHaveLength(36);
  });

  it("seats a second player and turns away a third", () => {
    const { rooms } = makeRooms();
    const { code } = rooms.create("Ada");
    expect(rooms.join(code, "Bo")).toMatchObject({ code, side: "b" });
    expect(rooms.join(code, "Cy")).toEqual({ error: "full" });
    expect(rooms.join("ZZZZZ", "Cy")).toEqual({ error: "not-found" });
  });

  it("lets a player return to their seat with the token", () => {
    const { rooms } = makeRooms();
    const created = rooms.create("Ada");
    const guest = rooms.join(created.code, "Bo");
    if ("error" in guest) throw new Error(guest.error);
    expect(rooms.join(created.code, "Ada", created.token)).toMatchObject({ side: "a" });
    expect(rooms.join(created.code, "Bea", guest.token)).toMatchObject({ side: "b" });
    expect(rooms.view(created.code, "a", ONLINE)?.seats.b.name).toBe("Bea");
  });

  it("keeps a submitted setup to its owner", () => {
    const { rooms } = makeRooms();
    const { code } = rooms.create("Ada");
    rooms.join(code, "Bo");
    expect(rooms.act(code, "a", { t: "ready", setup: setupA })).toBeNull();
    expect(rooms.view(code, "a", ONLINE)?.setup).toEqual(setupA);
    const other = rooms.view(code, "b", ONLINE);
    expect(other?.setup).toBeNull();
    expect(other?.seats.a.ready).toBe(true);
    expect(other?.board).toBeNull();
  });

  it("refuses a broken setup and lets a player take back ready", () => {
    const { rooms } = makeRooms();
    const { code } = rooms.create("Ada");
    expect(rooms.act(code, "a", { t: "ready", setup: setupB })).toBe("setup");
    rooms.act(code, "a", { t: "ready", setup: setupA });
    rooms.act(code, "a", { t: "unready" });
    expect(rooms.view(code, "a", ONLINE)?.seats.a.ready).toBe(false);
  });

  it("starts the battle once both sides are ready, hiding the enemy army", () => {
    const { rooms, code } = battle();
    const view = rooms.view(code, "a", ONLINE)!;
    expect(view.phase).toBe("battle");
    expect(view.turn).toBe("a");
    expect(view.previousSetup).toEqual(setupA);
    const enemy = view.board!.filter((piece) => piece?.side === "b");
    expect(enemy).toHaveLength(40);
    expect(enemy.every((piece) => piece?.kind === null)).toBe(true);
    expect(view.board!.filter((piece) => piece?.side === "a" && piece.kind)).toHaveLength(40);
  });

  it("plays moves in turn", () => {
    const { rooms, code } = battle();
    const viewB = rooms.view(code, "b", ONLINE)!;
    expect(rooms.act(code, "b", { t: "move", ...firstMove(viewB) })).toBe("move");
    const move = firstMove(rooms.view(code, "a", ONLINE)!);
    expect(rooms.act(code, "a", { t: "move", ...move })).toBeNull();
    const after = rooms.view(code, "b", ONLINE)!;
    expect(after.turn).toBe("b");
    expect(after.lastMove).toMatchObject({ side: "a", ...move, number: 1 });
  });

  it("ends the game on resign and shows every piece", () => {
    const { rooms, code } = battle();
    expect(rooms.act(code, "a", { t: "resign" })).toBeNull();
    const view = rooms.view(code, "a", ONLINE)!;
    expect(view.phase).toBe("over");
    expect(view.result).toEqual({ winner: "b", reason: "resign" });
    expect(view.board!.every((piece) => !piece || piece.kind)).toBe(true);
  });

  it("starts a new setup once both players ask for a rematch", () => {
    const { rooms, code } = battle();
    rooms.act(code, "a", { t: "resign" });
    rooms.act(code, "a", { t: "rematch" });
    expect(rooms.view(code, "b", ONLINE)?.seats.a.rematch).toBe(true);
    expect(rooms.view(code, "b", ONLINE)?.phase).toBe("over");
    rooms.act(code, "b", { t: "rematch" });
    const view = rooms.view(code, "b", ONLINE)!;
    expect(view.phase).toBe("setup");
    expect(view.board).toBeNull();
    expect(view.previousSetup).toEqual(setupB);
  });

  it("plays on the map the creator picked", () => {
    const { rooms } = makeRooms();
    const { code } = rooms.create("Ada", "caravanRoad");
    rooms.join(code, "Bo");
    const long = mapOf("caravanRoad").field;
    expect(rooms.view(code, "b", ONLINE)?.map).toBe("caravanRoad");
    // A classic setup misses the zone on a field of twelve rows.
    expect(rooms.act(code, "a", { t: "ready", setup: setupA })).toBe("setup");
    const ready = (side: "a" | "b", seed: number) =>
      rooms.act(code, side, { t: "ready", setup: randomFill(long, side, [], seeded(seed)) });
    expect(ready("a", 3)).toBeNull();
    expect(ready("b", 4)).toBeNull();
    expect(rooms.view(code, "a", ONLINE)?.board).toHaveLength(120);
  });

  it("refuses actions that do not fit the phase", () => {
    const { rooms } = makeRooms();
    const { code } = rooms.create("Ada");
    expect(rooms.act(code, "a", { t: "move", from: 60, to: 50 })).toBe("move");
    expect(rooms.act(code, "a", { t: "resign" })).toBe("invalid");
    expect(rooms.act(code, "a", { t: "rematch" })).toBe("invalid");
  });
});

describe("RoomStore", () => {
  it("keeps rooms across restarts", () => {
    const { db, rooms } = makeRooms();
    const { code } = rooms.create("Ada");
    const restarted = new Rooms(new RoomStore(db));
    expect(restarted.view(code, "a", ONLINE)?.seats.a.name).toBe("Ada");
  });

  it("upgrades rooms saved before there were maps", () => {
    const { db } = makeRooms();
    const old = {
      v: 1,
      code: "OLD23",
      createdAt: 1,
      updatedAt: 1_000,
      seats: { a: { token: "t", name: "Ada" } },
      setups: {},
      previousSetups: {},
      game: null,
      rematch: [],
    };
    db.prepare("INSERT INTO rooms (code, data, updated_at) VALUES (?, ?, ?)").run(
      old.code,
      JSON.stringify(old),
      old.updatedAt,
    );
    expect(new RoomStore(db).get(old.code)).toMatchObject({ v: 2, map: "meadow" });
  });

  it("prunes rooms nobody touched", () => {
    let time = 1_000;
    const { store, rooms } = makeRooms(() => time);
    const old = rooms.create("Ada").code;
    time = 5_000;
    const fresh = rooms.create("Bo").code;
    expect(store.prune(2_000)).toBe(1);
    expect(store.has(old)).toBe(false);
    expect(store.has(fresh)).toBe(true);
  });
});
