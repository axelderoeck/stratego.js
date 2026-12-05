import { WebSocket } from "ws";
import type { Side } from "../shared/engine/index.ts";
import type { ClientMessage, ServerMessage } from "../shared/protocol.ts";
import { parseMessage } from "./messages.ts";
import type { Rooms } from "./rooms.ts";
import { APP_VERSION } from "./version.ts";

interface Link {
  code?: string;
  side?: Side;
  alive: boolean;
}

/**
 * Connects sockets to rooms and pushes each player their own view after every
 * change: an action, a player coming or going, or a clock that ran out.
 */
export class Hub {
  private links = new Map<WebSocket, Link>();
  private rooms: Rooms;

  constructor(rooms: Rooms) {
    this.rooms = rooms;
    rooms.subscribe((code) => this.broadcast(code));
  }

  /** The rooms someone is connected to. */
  codes() {
    const codes = new Set<string>();
    for (const link of this.links.values()) if (link.code) codes.add(link.code);
    return codes;
  }

  connect(ws: WebSocket) {
    this.links.set(ws, { alive: true });
    ws.on("message", (data) => this.receive(ws, data.toString()));
    ws.on("pong", () => {
      const link = this.links.get(ws);
      if (link) link.alive = true;
    });
    ws.on("close", () => this.disconnect(ws));
    ws.on("error", () => ws.terminate());
    send(ws, { t: "hello", version: APP_VERSION });
  }

  /** Ping every socket; drop the ones that did not answer the last ping. */
  heartbeat() {
    for (const [ws, link] of this.links) {
      if (!link.alive) {
        ws.terminate();
        continue;
      }
      link.alive = false;
      ws.ping();
    }
  }

  private receive(ws: WebSocket, raw: string) {
    const message = parseMessage(raw);
    if (!message) return send(ws, { t: "error", code: "invalid" });
    if (message.t === "ping") return send(ws, { t: "pong" });
    if (message.t === "join") return this.join(ws, message);

    const link = this.links.get(ws);
    if (!link?.code || !link.side) return send(ws, { t: "error", code: "invalid" });
    // A change reaches every player through the subscription to rooms.
    const error = this.rooms.act(link.code, link.side, message);
    if (!error) return;
    send(ws, { t: "error", code: error });
    // Resend the real state so a client that got out of step catches up.
    const view = this.rooms.view(link.code, link.side, this.online(link.code));
    if (view) send(ws, { t: "state", view });
  }

  private join(ws: WebSocket, message: Extract<ClientMessage, { t: "join" }>) {
    const seat = this.rooms.join(message.code, message.name, message.token);
    if ("error" in seat) return send(ws, { t: "error", code: seat.error });
    const previous = this.links.get(ws)?.code;
    this.links.set(ws, { code: seat.code, side: seat.side, alive: true });
    send(ws, { t: "joined", ...seat });
    if (previous && previous !== seat.code) this.broadcast(previous);
    this.broadcast(seat.code);
  }

  private disconnect(ws: WebSocket) {
    const code = this.links.get(ws)?.code;
    this.links.delete(ws);
    if (code) this.broadcast(code);
  }

  private online(code: string): Record<Side, boolean> {
    const online = { a: false, b: false };
    for (const link of this.links.values()) {
      if (link.code === code && link.side) online[link.side] = true;
    }
    return online;
  }

  private broadcast(code: string) {
    const online = this.online(code);
    for (const [ws, link] of this.links) {
      if (link.code !== code || !link.side) continue;
      const view = this.rooms.view(code, link.side, online);
      if (view) send(ws, { t: "state", view });
    }
  }
}

function send(ws: WebSocket, message: ServerMessage) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
}
