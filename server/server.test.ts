import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CLASSIC, randomFill, targets } from "../shared/engine/index.ts";
import { seeded } from "../shared/engine/testing.ts";
import type { ClientMessage, CreatedGame, GameView, ServerMessage } from "../shared/protocol.ts";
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
  });
  host = `127.0.0.1:${await server.ready}`;
});

afterAll(async () => {
  await server.close();
  rmSync(dataDir, { recursive: true, force: true });
});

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

  it("answers unknown API paths with 404", async () => {
    expect((await fetch(`http://${host}/api/nope`)).status).toBe(404);
  });

  it("plays a game between two clients", async () => {
    const response = await fetch(`http://${host}/api/games`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "Ada", map: "tundra" }),
    });
    expect(response.status).toBe(201);
    const created = (await response.json()) as CreatedGame;

    const ada = await Client.open();
    expect(await ada.next("hello")).toMatchObject({ version: expect.any(String) });
    ada.send({ t: "join", code: created.code, name: "Ada", token: created.token });
    expect(await ada.next("joined")).toMatchObject({ side: "a" });
    await ada.view(
      (view) => view.phase === "setup" && !view.seats.b.taken && view.map === "tundra",
    );

    const bo = await Client.open();
    bo.send({ t: "join", code: created.code.toLowerCase(), name: "Bo" });
    expect(await bo.next("joined")).toMatchObject({ side: "b", code: created.code });
    await ada.view((view) => view.seats.b.taken && view.seats.b.connected);

    const third = await Client.open();
    third.send({ t: "join", code: created.code, name: "Cy" });
    expect(await third.next("error")).toEqual({ t: "error", code: "full" });
    third.close();

    ada.send({ t: "ready", setup: randomFill(CLASSIC, "a", [], seeded(1)) });
    bo.send({ t: "ready", setup: randomFill(CLASSIC, "b", [], seeded(2)) });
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
