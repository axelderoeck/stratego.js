import { create } from "zustand";
import { CLASSIC, CLASSIC_ARMY } from "@shared/engine";
import type { PieceKind, Placement, Square } from "@shared/engine";
import { gameField } from "@shared/client/game";
import { clearDraft, fillDraft, pickKind, removeSelected, tapSquare } from "@shared/client/setup";
import type { Draft } from "@shared/client/setup";
import type { GameView } from "@shared/protocol";

interface SetupState extends Draft {
  /** The game this draft belongs to; null when no setup is going on. */
  code: string | null;
}

const EMPTY: SetupState = {
  code: null,
  side: "a",
  field: CLASSIC,
  army: CLASSIC_ARMY,
  placements: [],
  picked: null,
  selected: null,
};

/** The player's setup while they arrange it. Kept per game on this device until the battle starts. */
export const useSetup = create<SetupState>(() => EMPTY);

const draftKey = (code: string) => `fogline:draft:${code}`;

function loadDraft(code: string): Placement[] | null {
  try {
    const draft = JSON.parse(localStorage.getItem(draftKey(code)) ?? "null");
    return Array.isArray(draft) ? draft : null;
  } catch {
    return null;
  }
}

useSetup.subscribe(({ code, placements }) => {
  if (!code) return;
  try {
    localStorage.setItem(draftKey(code), JSON.stringify(placements));
  } catch {
    // Storage blocked or full: the draft only lives in memory then.
  }
});

/** Follow the server: start a draft when a setup begins, drop it once the battle starts. */
export function syncSetup(view: GameView) {
  const state = useSetup.getState();
  if (view.phase !== "setup") {
    if (state.code !== view.code) return;
    useSetup.setState(EMPTY);
    localStorage.removeItem(draftKey(view.code));
    return;
  }
  if (state.code === view.code && state.side === view.you) return;
  const placements = loadDraft(view.code) ?? view.previousSetup ?? [];
  const { code, you: side, army } = view;
  useSetup.setState({ ...EMPTY, code, side, field: gameField(view), army, placements });
}

/** What the setup screen does to the draft; the rules of it live in shared/client/setup.ts. */
export const setupActions = {
  pick: (kind: PieceKind) => useSetup.setState((state) => pickKind(state, kind)),
  /** A tap on a board square: place, move, swap or select. */
  tap: (square: Square) => useSetup.setState((state) => tapSquare(state, square)),
  /** Send the selected piece back to the tray. */
  remove: () => useSetup.setState((state) => removeSelected(state)),
  fill: () => useSetup.setState((state) => fillDraft(state)),
  clear: () => useSetup.setState((state) => clearDraft(state)),
  use: (placements: Placement[]) => useSetup.setState({ placements, picked: null, selected: null }),
};
