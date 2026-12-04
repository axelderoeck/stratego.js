import { create } from "zustand";
import type { GameView } from "@shared/protocol";

export type ConnectionStatus = "connecting" | "online" | "reconnecting";

/** Reasons a visit to a game ends before it starts. */
export type Failure = "not-found" | "full";

interface GameState {
  code: string | null;
  status: ConnectionStatus;
  view: GameView | null;
  failure: Failure | null;
  /** The last move whose fight was shown, or that happened before this visit. */
  seenMove: number;
  /** The last move that happened before this visit or this battle: it is not animated. */
  baseMove: number;
}

/** The game this tab is connected to. Written by the connection, read by the views. */
export const useGame = create<GameState>(() => ({
  code: null,
  status: "connecting",
  view: null,
  failure: null,
  seenMove: 0,
  baseMove: 0,
}));
