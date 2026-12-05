import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ServerMessage } from "../protocol.ts";
import { GameConnection } from "./connection.ts";
import type { ConnectionHost, SocketEvents } from "./connection.ts";

/** A host whose sockets the test opens, feeds and drops by hand. */
function setup(token?: string) {
  const sockets: { events: SocketEvents; sent: unknown[]; closed: boolean }[] = [];
  const host = {
    connect(events) {
      const socket = { events, sent: [] as unknown[], closed: false };
      sockets.push(socket);
      return {
        open: true,
        send: (data) => socket.sent.push(JSON.parse(data)),
        close: () => (socket.closed = true),
      };
    },
    token: vi.fn(() => token),
    seated: vi.fn(),
    forget: vi.fn(),
    status: vi.fn(),
    version: vi.fn(),
    view: vi.fn(),
    failed: vi.fn(),
    refused: vi.fn(),
  } satisfies ConnectionHost;
  const connection = new GameConnection(host);
  const last = () => sockets[sockets.length - 1];
  const receive = (message: ServerMessage) => last().events.message(JSON.stringify(message));
  return { host, connection, sockets, last, receive };
}

describe("GameConnection", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("joins with the seat token and keeps the seat it gets", () => {
    const { host, connection, last, receive } = setup("secret");
    connection.open("ABCDE", "Ada");
    last().events.open();
    expect(last().sent).toEqual([{ t: "join", code: "ABCDE", name: "Ada", token: "secret" }]);
    receive({ t: "joined", code: "ABCDE", side: "b", token: "secret" });
    expect(host.seated).toHaveBeenCalledWith({ code: "ABCDE", side: "b", token: "secret" });
    expect(host.status).toHaveBeenLastCalledWith("online");
  });

  it("comes back after a drop, waiting longer each time", () => {
    const { host, connection, sockets, last } = setup();
    connection.open("ABCDE", "Ada");
    last().events.close();
    expect(host.status).toHaveBeenLastCalledWith("reconnecting");
    vi.advanceTimersByTime(499);
    expect(sockets).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(2);
    last().events.close();
    vi.advanceTimersByTime(999);
    expect(sockets).toHaveLength(2);
    vi.advanceTimersByTime(1);
    expect(sockets).toHaveLength(3);
  });

  it("forgets a game that is gone and stops trying", () => {
    const { host, connection, sockets, last, receive } = setup();
    connection.open("ABCDE", "Ada");
    receive({ t: "error", code: "not-found" });
    expect(host.forget).toHaveBeenCalledWith("ABCDE");
    expect(host.failed).toHaveBeenCalledWith("not-found");
    expect(last().closed).toBe(true);
    vi.advanceTimersByTime(10_000);
    expect(sockets).toHaveLength(1);
  });

  it("passes on views and refused actions", () => {
    const { host, connection, receive } = setup();
    connection.open("ABCDE", "Ada");
    receive({ t: "error", code: "move" });
    expect(host.refused).toHaveBeenCalledWith("move");
    receive({ t: "hello", version: "1.2.3" });
    expect(host.version).toHaveBeenCalledWith("1.2.3");
  });

  it("pings while connected", () => {
    const { connection, last } = setup();
    connection.open("ABCDE", "Ada");
    last().events.open();
    vi.advanceTimersByTime(25_000);
    expect(last().sent).toContainEqual({ t: "ping" });
  });
});
