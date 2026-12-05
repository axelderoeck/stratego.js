import type { Side } from "../engine/index.ts";
import type { ClientMessage, ErrorCode, GameView, ServerMessage } from "../protocol.ts";

export type ConnectionStatus = "connecting" | "online" | "reconnecting";
/** Reasons a visit to a game ends before it starts. */
export type Failure = "not-found" | "full";

export interface SocketEvents {
  open(): void;
  message(data: string): void;
  close(): void;
}

/** A WebSocket to the game server's /ws, opened by the platform. */
export interface SocketLink {
  readonly open: boolean;
  send(data: string): void;
  /** Close it without calling the events again. */
  close(): void;
}

/** What a client platform gives the connection: a socket, seat storage and somewhere to report. */
export interface ConnectionHost {
  connect(events: SocketEvents): SocketLink;
  /** The token of this device's seat in a game, to come back to it. */
  token(code: string): string | undefined;
  /** The server gave this device a seat: keep it. */
  seated(seat: { code: string; side: Side; token: string }): void;
  /** The game is gone: forget the seat. */
  forget(code: string): void;
  status(status: ConnectionStatus): void;
  /** The server's version, sent first on every connection. */
  version(version: string): void;
  view(view: GameView): void;
  /** The visit ends: the game does not exist, or both seats are taken. */
  failed(failure: Failure): void;
  /** One action was refused; the server sends the real state next. */
  refused(code: ErrorCode): void;
}

const PING_MS = 25_000;
const MAX_RETRY_MS = 8_000;

/**
 * A player's link to one game. It joins the game it was opened for, comes
 * back with the seat token after a drop (0.5 s doubling to 8 s) and pings so
 * an idle socket stays up. Every platform gives it its own socket and storage.
 */
export class GameConnection {
  private host: ConnectionHost;
  private link: SocketLink | null = null;
  private target: { code: string; name: string } | null = null;
  private attempts = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private pingTimer: ReturnType<typeof setInterval> | undefined;

  constructor(host: ConnectionHost) {
    this.host = host;
  }

  open(code: string, name: string) {
    this.close();
    this.target = { code, name };
    this.host.status("connecting");
    this.connect();
  }

  close() {
    this.target = null;
    clearTimeout(this.retryTimer);
    this.drop();
  }

  send(message: ClientMessage) {
    if (this.link?.open) this.link.send(JSON.stringify(message));
  }

  private connect() {
    this.link = this.host.connect({
      open: () => {
        if (!this.target) return;
        const { code, name } = this.target;
        this.send({ t: "join", code, name, token: this.host.token(code) });
        this.pingTimer = setInterval(() => this.send({ t: "ping" }), PING_MS);
      },
      message: (data) => this.receive(JSON.parse(data) as ServerMessage),
      close: () => {
        this.drop();
        if (!this.target) return;
        this.host.status("reconnecting");
        const delay = Math.min(500 * 2 ** this.attempts++, MAX_RETRY_MS);
        this.retryTimer = setTimeout(() => this.connect(), delay);
      },
    });
  }

  private receive(message: ServerMessage) {
    switch (message.t) {
      case "hello":
        this.host.version(message.version);
        break;
      case "joined":
        this.attempts = 0;
        this.host.seated({ code: message.code, side: message.side, token: message.token });
        this.host.status("online");
        break;
      case "state":
        this.host.view(message.view);
        break;
      case "error":
        if (message.code === "not-found" || message.code === "full") {
          if (message.code === "not-found" && this.target) this.host.forget(this.target.code);
          this.close();
          this.host.failed(message.code);
        } else {
          this.host.refused(message.code);
        }
        break;
      case "pong":
        break;
    }
  }

  /** Stop the current socket without retrying. */
  private drop() {
    clearInterval(this.pingTimer);
    this.link?.close();
    this.link = null;
  }
}
