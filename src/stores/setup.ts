import { create } from "zustand";
import { CLASSIC, inZone, mapOf, randomFill, trayCounts } from "@shared/engine";
import type { Field, PieceKind, Placement, Side, Square } from "@shared/engine";
import type { GameView } from "@shared/protocol";

interface SetupState {
  /** The game this draft belongs to; null when no setup is going on. */
  code: string | null;
  side: Side;
  /** The field of the game's map, for the zone and random fill. */
  field: Field;
  placements: Placement[];
  /** Kind chosen in the tray, placed with the next tap on an empty square. */
  picked: PieceKind | null;
  /** Placed piece chosen on the board, to move, swap or send back. */
  selected: Square | null;
}

const EMPTY: SetupState = {
  code: null,
  side: "a",
  field: CLASSIC,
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
  const { field } = mapOf(view.map);
  useSetup.setState({ ...EMPTY, code: view.code, side: view.you, field, placements });
}

/** Keep a picked kind while some are left in the tray. */
const stillPicked = (placements: Placement[], kind: PieceKind) =>
  trayCounts(placements)[kind] > 0 ? kind : null;

export const setupActions = {
  pick(kind: PieceKind) {
    useSetup.setState((state) => {
      if (trayCounts(state.placements)[kind] === 0) return {};
      return { picked: state.picked === kind ? null : kind, selected: null };
    });
  },

  /** A tap on a board square: place, move, swap or select. */
  tap(square: Square) {
    useSetup.setState((state): Partial<SetupState> => {
      if (!inZone(state.field, state.side, square)) return { selected: null };
      const occupant = state.placements.find((p) => p.square === square);
      const { selected, picked } = state;

      if (selected !== null) {
        if (selected === square) return { selected: null };
        const placements = state.placements.map((p) => {
          if (p.square === selected) return { ...p, square };
          if (p.square === square) return { ...p, square: selected };
          return p;
        });
        return { placements, selected: null };
      }
      if (picked) {
        if (occupant?.kind === picked) return {};
        const placements = occupant
          ? state.placements.map((p) => (p.square === square ? { square, kind: picked } : p))
          : [...state.placements, { square, kind: picked }];
        return { placements, picked: stillPicked(placements, picked) };
      }
      return occupant ? { selected: square } : {};
    });
  },

  /** Send the selected piece back to the tray. */
  remove() {
    useSetup.setState((state) => ({
      placements: state.placements.filter((p) => p.square !== state.selected),
      selected: null,
    }));
  },

  fill() {
    useSetup.setState((state) => ({
      placements: randomFill(state.field, state.side, state.placements),
      picked: null,
      selected: null,
    }));
  },

  clear() {
    useSetup.setState({ placements: [], picked: null, selected: null });
  },

  use(placements: Placement[]) {
    useSetup.setState({ placements, picked: null, selected: null });
  },
};
