import { toast } from "sonner";
import { GameConnection } from "@shared/client/connection";
import type { ClientMessage } from "@shared/protocol";
import i18n from "@/i18n";
import { useGame } from "@/stores/game";
import { syncSetup } from "@/stores/setup";
import { forgetSeat, getSeat, saveSeat } from "@/utils/seats";
import { checkVersion } from "@/utils/update";

function socketUrl() {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${location.host}/ws`;
}

/** The shared game connection, wired to this browser: its WebSocket, storage, stores and toasts. */
const client = new GameConnection({
  connect(events) {
    const socket = new WebSocket(socketUrl());
    socket.onopen = events.open;
    socket.onmessage = (event) => events.message(String(event.data));
    socket.onclose = events.close;
    return {
      get open() {
        return socket.readyState === WebSocket.OPEN;
      },
      send: (data) => socket.send(data),
      close() {
        socket.onopen = socket.onmessage = socket.onclose = null;
        socket.close();
      },
    };
  },
  token: (code) => getSeat(code)?.token,
  seated: saveSeat,
  forget: forgetSeat,
  status: (status) => useGame.setState({ status }),
  version: checkVersion,
  view(view) {
    syncSetup(view);
    // Moves and fights from before this visit are not replayed. A rematch starts afresh.
    const fresh = useGame.getState().view === null || view.phase === "setup";
    const last = view.lastMove?.number ?? 0;
    useGame.setState(fresh ? { view, seenMove: last, baseMove: last } : { view });
  },
  failed: (failure) => useGame.setState({ failure }),
  refused: (code) => toast.error(i18n.t(`game.errors.${code}`)),
});

/** The one WebSocket to the game server. */
export const connection = {
  /** Join a game, or come back to your seat in it. */
  open(code: string, name: string) {
    useGame.setState({ code, view: null, failure: null, seenMove: 0, baseMove: 0 });
    client.open(code, name);
  },
  close: () => client.close(),
  send: (message: ClientMessage) => client.send(message),
};
