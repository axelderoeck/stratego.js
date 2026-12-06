import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  CLASSIC_ARMY,
  DEFAULT_DAYS,
  DEFAULT_MAP,
  MAX_ARMY,
  armyError,
  parseArmy,
  sameArmy,
} from "@shared/engine";
import type { Army, DaysPerMove } from "@shared/engine";
import { DEFAULT_COLOR, isArmyColor } from "@shared/colors";
import type { ArmyColor } from "@shared/colors";
import { NAME_MAX } from "@shared/protocol";
import i18n, { startLanguage, type Language } from "@/i18n";

export type ThemeChoice = "system" | "light" | "dark";
/** Who a new game is against: a friend through a link, or the computer. */
export type Opponent = "friend" | "bot";

interface SettingsState {
  theme: ThemeChoice;
  language: Language;
  /** Shown to the opponent; empty means "Player". */
  name: string;
  /** The map for new games: a map id, or "random". */
  map: string;
  /** The time per move for new games. */
  days: DaysPerMove;
  /** The army for new games; null is the classic army. */
  army: Army | null;
  opponent: Opponent;
  /** Your army's color in the games you start; the opponent gets the other one. */
  color: ArmyColor;
  setTheme: (theme: ThemeChoice) => void;
  setLanguage: (language: Language) => void;
  setName: (name: string) => void;
  setMap: (map: string) => void;
  setDays: (days: DaysPerMove) => void;
  setArmy: (army: Army) => void;
  setOpponent: (opponent: Opponent) => void;
  setColor: (color: ArmyColor) => void;
}

/** Preferences of whoever uses this device. There are no accounts, so they stay here. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      language: startLanguage,
      name: "",
      map: DEFAULT_MAP,
      days: DEFAULT_DAYS,
      army: null,
      opponent: "friend",
      color: DEFAULT_COLOR,
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => {
        void i18n.changeLanguage(language);
        document.documentElement.lang = language;
        set({ language });
      },
      setName: (name) => set({ name: name.slice(0, NAME_MAX) }),
      setMap: (map) => set({ map }),
      setDays: (days) => set({ days }),
      setArmy: (army) => set({ army: sameArmy(army, CLASSIC_ARMY) ? null : army }),
      setOpponent: (opponent) => set({ opponent }),
      setColor: (color) => set({ color }),
    }),
    {
      name: "fogline:settings",
      version: 1,
      partialize: ({ theme, language, name, map, days, army, opponent, color }) => ({
        theme,
        language,
        name,
        map,
        days,
        army,
        opponent,
        color,
      }),
      // A stored army that cannot play is left out: new games get the classic army.
      merge: (stored, current) => {
        const state = { ...current, ...(stored as Partial<SettingsState>) };
        const army = parseArmy(state.army);
        return {
          ...state,
          army: army && !armyError(army, MAX_ARMY) ? army : null,
          opponent: state.opponent === "bot" ? "bot" : "friend",
          color: isArmyColor(state.color) ? state.color : DEFAULT_COLOR,
        };
      },
    },
  ),
);
