import { mkdirSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import path from "node:path";
import { WebSocketServer } from "ws";
import { DAY } from "../shared/engine/index.ts";
import { createApp } from "./app.ts";
import { openDatabase } from "./db.ts";
import { BotPlayer } from "./bot.ts";
import { Hub } from "./hub.ts";
import { Rooms } from "./rooms.ts";
import { RoomStore } from "./store.ts";

/** Rooms nobody touched for this long are removed. */
export const ROOM_TTL = 30 * DAY;
/** How often the clocks of the games people are watching are checked (ms). */
const CLOCK_TICK = 30_000;

export interface ServerOptions {
  /** 0 picks a free port. */
  port: number;
  dataDir: string;
  distDir: string;
  /** Picks who moves first, and random setups when time runs out. */
  random?: () => number;
  /** How long the computer waits before it plays (ms). */
  botDelay?: number;
}

/** Start the HTTP API, the WebSocket hub on /ws and the room store. */
export function startServer(options: ServerOptions) {
  mkdirSync(options.dataDir, { recursive: true });
  const db = openDatabase(path.join(options.dataDir, "fogline.db"));
  const store = new RoomStore(db);
  const prune = () => store.prune(Date.now() - ROOM_TTL);
  prune();

  const rooms = new Rooms(store, { random: options.random });
  const hub = new Hub(rooms);
  const bot = new BotPlayer(rooms, options.botDelay);
  const server = createServer(createApp(rooms, options.distDir));
  const wss = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });

  server.on("upgrade", (req, socket, head) => {
    if (new URL(req.url ?? "/", "http://localhost").pathname !== "/ws") {
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => hub.connect(ws));
  });

  const timers = [
    setInterval(() => hub.heartbeat(), 30_000),
    setInterval(() => {
      const codes = hub.codes();
      rooms.tick(codes);
      // Catch up on a turn the computer missed, say while the server restarted.
      for (const code of codes) bot.wake(code);
    }, CLOCK_TICK),
    setInterval(prune, DAY),
  ];
  for (const timer of timers) timer.unref();

  const ready = new Promise<number>((resolve) => {
    server.listen(options.port, () => resolve((server.address() as AddressInfo).port));
  });

  async function close() {
    for (const timer of timers) clearInterval(timer);
    bot.close();
    for (const ws of wss.clients) ws.terminate();
    wss.close();
    await new Promise((resolve) => server.close(resolve));
    db.close();
  }

  return { ready, close };
}
