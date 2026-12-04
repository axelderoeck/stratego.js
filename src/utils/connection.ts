import { toast } from "sonner";
import type { ClientMessage, ServerMessage } from "@shared/protocol";
import i18n from "@/i18n";
import { useGame } from "@/stores/game";
import { syncSetup } from "@/stores/setup";
import { forgetSeat, getSeat, saveSeat } from "@/utils/seats";
import { checkVersion } from "@/utils/update";

const PING_MS = 25_000;
const MAX_RETRY_MS = 8_000;

function socketUrl() {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${location.host}/ws`;
}

/**
 * The one WebSocket to the game server. It joins the game it was opened for,
 * comes back with the saved seat token after a drop, and feeds every state
 * into the game store.
 */
class Connection {
  private socket: WebSocket | null = null;
  private target: { code: string; name: string } | null = null;
  private attempts = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;
  private pingTimer: ReturnType<typeof setInterval> | undefined;

  open(code: string, name: string) {
    this.close();
    this.target = { code, name };
    useGame.setState({
      code,
      status: "connecting",
      view: null,
      failure: null,
      seenMove: 0,
      baseMove: 0,
    });
    this.connect();
  }

  close() {
    this.target = null;
    clearTimeout(this.retryTimer);
    this.drop();
  }

  send(message: ClientMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify(message));
  }

  private connect() {
    const socket = new WebSocket(socketUrl());
    this.socket = socket;
    socket.onopen = () => {
      if (!this.target) return;
      const { code, name } = this.target;
      this.send({ t: "join", code, name, token: getSeat(code)?.token });
      this.pingTimer = setInterval(() => this.send({ t: "ping" }), PING_MS);
    };
    socket.onmessage = (event) => this.receive(JSON.parse(event.data) as ServerMessage);
    socket.onclose = () => {
      this.drop();
      if (!this.target) return;
      useGame.setState({ status: "reconnecting" });
      const delay = Math.min(500 * 2 ** this.attempts++, MAX_RETRY_MS);
      this.retryTimer = setTimeout(() => this.connect(), delay);
    };
  }

  private receive(message: ServerMessage) {
    switch (message.t) {
      case "hello":
        checkVersion(message.version);
        break;
      case "joined":
        saveSeat({ code: message.code, side: message.side, token: message.token });
        this.attempts = 0;
        useGame.setState({ status: "online" });
        break;
      case "state": {
        const { view } = message;
        syncSetup(view);
        // Moves and fights from before this visit are not replayed. A rematch starts afresh.
        const fresh = useGame.getState().view === null || view.phase === "setup";
        const last = view.lastMove?.number ?? 0;
        useGame.setState(fresh ? { view, seenMove: last, baseMove: last } : { view });
        break;
      }
      case "error":
        if (message.code === "not-found" || message.code === "full") {
          if (message.code === "not-found" && this.target) forgetSeat(this.target.code);
          this.close();
          useGame.setState({ failure: message.code });
        } else {
          toast.error(i18n.t(`game.errors.${message.code}`));
        }
        break;
      case "pong":
        break;
    }
  }

  /** Stop the current socket without retrying. */
  private drop() {
    clearInterval(this.pingTimer);
    if (!this.socket) return;
    this.socket.onopen = this.socket.onmessage = this.socket.onclose = null;
    this.socket.close();
    this.socket = null;
  }
}

export const connection = new Connection();
