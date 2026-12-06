import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  CLASSIC,
  CLASSIC_ARMY,
  mapOf,
  randomFill,
  sameArmy,
  targets,
} from "../shared/engine/index.ts";
import { seeded } from "../shared/engine/testing.ts";
import type {
  ClientMessage,
  CreatedGame,
  GameView,
  ServerMessage,
  SummaryResponse,
} from "../shared/protocol.ts";
import { startServer } from "./server.ts";

let server: ReturnType<typeof startServer>;
let dataDir: string;
let host: string;

beforeAll(async () => {
  dataDir = mkdtempSync(path.join(tmpdir(), "fogline-server-"));
  server = startServer({
    port: 0,
    dataDir,
    distDir: path.join(dataDir, "no-build"),
    random: () => 0.1,
    botDelay: 5,
  });
  host = `127.0.0.1:${await server.ready}`;
});

afterAll(async () => {
  await server.close();
  rmSync(dataDir, { recursive: true, force: true });
});

function post(path: string, body: unknown) {
  return fetch(`http://${host}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

/** A test client that keeps every message and waits for the ones it needs. */
class Client {
  private messages: ServerMessage[] = [];
  private seen = 0;
  private wake: (() => void) | null = null;
  private socket: WebSocket;

  private constructor(socket: WebSocket) {
    this.socket = socket;
    socket.addEventListener("message", (event) => {
      this.messages.push(JSON.parse(String(event.data)));
      this.wake?.();
    });
  }

  static open() {
    const socket = new WebSocket(`ws://${host}/ws`);
    return new Promise<Client>((resolve, reject) => {
      socket.addEventListener("open", () => resolve(new Client(socket)));
      socket.addEventListener("error", reject);
    });
  }

  send(message: ClientMessage) {
    this.socket.send(JSON.stringify(message));
  }

  /** The next message (after the last one waited for) that matches. */
  async next<T extends ServerMessage["t"]>(
    t: T,
    match: (message: Extract<ServerMessage, { t: T }>) => boolean = () => true,
  ): Promise<Extract<ServerMessage, { t: T }>> {
    for (;;) {
      while (this.seen < this.messages.length) {
        const message = this.messages[this.seen++];
        if (message.t === t && match(message as Extract<ServerMessage, { t: T }>)) {
          return message as Extract<ServerMessage, { t: T }>;
        }
      }
      await new Promise<void>((resolve) => (this.wake = resolve));
    }
  }

  view(match: (view: GameView) => boolean) {
    return this.next("state", (message) => match(message.view)).then((message) => message.view);
  }

  close() {
    this.socket.close();
  }
}

describe("game server", () => {
  it("reports its health and version", async () => {
    const response = await fetch(`http://${host}/api/health`);
    expect(await response.json()).toMatchObject({ ok: true, version: expect.any(String) });
  });

  it("creates a game with the army its creator set", async () => {
    const army = { ...CLASSIC_ARMY, scout: 18 };
    const response = await post("/api/games", { name: "Ada", map: "random", army });
    const created = (await response.json()) as CreatedGame;
    const ada = await Client.open();
    ada.send({ t: "join", code: created.code, name: "Ada", token: created.token });
    await ada.view((view) => sameArmy(view.army, army) && mapOf(view.map).capacity === 50);
    ada.close();
  });

  it("answers unknown API paths with 404", async () => {
    expect((await fetch(`http://${host}/api/nope`)).status).toBe(404);
  });

  it("plays a game between two clients", async () => {
    const body = { name: "Ada", map: "tundra", days: 5, color: "blue" };
    const response = await post("/api/games", body);
    expect(response.status).toBe(201);
    const created = (await response.json()) as CreatedGame;

    const ada = await Client.open();
    expect(await ada.next("hello")).toMatchObject({ version: expect.any(String) });
    ada.send({ t: "join", code: created.code, name: "Ada", token: created.token });
    expect(await ada.next("joined")).toMatchObject({ side: "a" });
    await ada.view(
      (view) =>
        view.phase === "setup" &&
        !view.seats.b.taken &&
        view.map === "tundra" &&
        view.days === 5 &&
        view.colors.a === "blue" &&
        view.colors.b === "red" &&
        view.deadline === null,
    );

    const bo = await Client.open();
    bo.send({ t: "join", code: created.code.toLowerCase(), name: "Bo" });
    expect(await bo.next("joined")).toMatchObject({ side: "b", code: created.code });
    await ada.view((view) => view.seats.b.connected && view.deadline !== null);

    const third = await Client.open();
    third.send({ t: "join", code: created.code, name: "Cy" });
    expect(await third.next("error")).toEqual({ t: "error", code: "full" });
    third.close();

    ada.send({ t: "ready", setup: randomFill(CLASSIC, "a", [], CLASSIC_ARMY, seeded(1)) });
    bo.send({ t: "ready", setup: randomFill(CLASSIC, "b", [], CLASSIC_ARMY, seeded(2)) });
    const start = await ada.view((view) => view.phase === "battle");
    expect(start.turn).toBe("a");
    await bo.view((view) => view.phase === "battle");

    bo.send({ t: "move", from: 30, to: 40 });
    expect(await bo.next("error")).toEqual({ t: "error", code: "move" });

    const from = start.board!.findIndex(
      (piece, square) => piece?.side === "a" && targets(CLASSIC, start.board!, square).length > 0,
    );
    const [to] = targets(CLASSIC, start.board!, from);
    ada.send({ t: "move", from, to });
    const seen = await bo.view((view) => view.lastMove?.number === 1);
    expect(seen.lastMove).toMatchObject({ side: "a", from, to });
    expect(seen.turn).toBe("b");

    bo.close();
    await ada.view((view) => !view.seats.b.connected);
    ada.close();
  });

  it("plays a game against the computer", async () => {
    const created = (await (
      await post("/api/games", { name: "Ada", bot: true })
    ).json()) as CreatedGame;
    const ada = await Client.open();
    ada.send({ t: "join", code: created.code, name: "Ada", token: created.token });
    await ada.view(
      (view) => view.bot && view.seats.b.ready && view.seats.b.connected && view.deadline === null,
    );

    const third = await Client.open();
    third.send({ t: "join", code: created.code, name: "Cy" });
    expect(await third.next("error")).toEqual({ t: "error", code: "full" });
    third.close();

    ada.send({ t: "ready", setup: randomFill(CLASSIC, "a", [], CLASSIC_ARMY, seeded(3)) });
    const start = await ada.view((view) => view.phase === "battle");
    expect(start).toMatchObject({ turn: "a", deadline: null });
    const from = start.board!.findIndex(
      (piece, square) => piece?.side === "a" && targets(CLASSIC, start.board!, square).length > 0,
    );
    const [to] = targets(CLASSIC, start.board!, from);
    ada.send({ t: "move", from, to });
    const answer = await ada.view((view) => view.lastMove?.number === 2);
    expect(answer).toMatchObject({ turn: "a", deadline: null, lastMove: { side: "b" } });
    ada.close();
  });

  it("sums up the games of a device", async () => {
    const created = (await (await post("/api/games", { name: "Ada" })).json()) as CreatedGame;
    const response = await post("/api/games/summaries", {
      seats: [
        { code: created.code.toLowerCase(), token: created.token },
        { code: "ZZZZZ", token: created.token },
      ],
    });
    const { games, gone } = (await response.json()) as SummaryResponse;
    expect(games).toHaveLength(1);
    expect(games[0]).toMatchObject({ code: created.code, you: "a", phase: "setup", days: 3 });
    expect(gone).toEqual(["ZZZZZ"]);
  });

  it("turns away unknown rooms and messages", async () => {
    const client = await Client.open();
    client.send({ t: "join", code: "ZZZZZ", name: "Ada" });
    expect(await client.next("error")).toEqual({ t: "error", code: "not-found" });
    client.send({ t: "resign" });
    expect(await client.next("error")).toEqual({ t: "error", code: "invalid" });
    client.send({ t: "ping" });
    expect(await client.next("pong")).toEqual({ t: "pong" });
    client.close();
  });
});
