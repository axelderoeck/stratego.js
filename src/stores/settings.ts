import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_DAYS, DEFAULT_MAP } from "@shared/engine";
import type { DaysPerMove } from "@shared/engine";
import { NAME_MAX } from "@shared/protocol";
import i18n, { startLanguage, type Language } from "@/i18n";

export type ThemeChoice = "system" | "light" | "dark";

interface SettingsState {
  theme: ThemeChoice;
  language: Language;
  /** Shown to the opponent; empty means "Player". */
  name: string;
  /** The map for new games: a map id, or "random". */
  map: string;
  /** The time per move for new games. */
  days: DaysPerMove;
  setTheme: (theme: ThemeChoice) => void;
  setLanguage: (language: Language) => void;
  setName: (name: string) => void;
  setMap: (map: string) => void;
  setDays: (days: DaysPerMove) => void;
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
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => {
        void i18n.changeLanguage(language);
        document.documentElement.lang = language;
        set({ language });
      },
      setName: (name) => set({ name: name.slice(0, NAME_MAX) }),
      setMap: (map) => set({ map }),
      setDays: (days) => set({ days }),
    }),
    {
      name: "fogline:settings",
      version: 1,
      partialize: ({ theme, language, name, map, days }) => ({ theme, language, name, map, days }),
    },
  ),
);
