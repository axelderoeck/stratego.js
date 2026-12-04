import { create } from "zustand";
import { persist } from "zustand/middleware";
import { NAME_MAX } from "@shared/protocol";
import i18n, { startLanguage, type Language } from "@/i18n";

export type ThemeChoice = "system" | "light" | "dark";

interface SettingsState {
  theme: ThemeChoice;
  language: Language;
  /** Shown to the opponent; empty means "Player". */
  name: string;
  setTheme: (theme: ThemeChoice) => void;
  setLanguage: (language: Language) => void;
  setName: (name: string) => void;
}

/** Preferences of whoever uses this device. There are no accounts, so they stay here. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      language: startLanguage,
      name: "",
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => {
        void i18n.changeLanguage(language);
        document.documentElement.lang = language;
        set({ language });
      },
      setName: (name) => set({ name: name.slice(0, NAME_MAX) }),
    }),
    {
      name: "fogline:settings",
      version: 1,
      partialize: ({ theme, language, name }) => ({ theme, language, name }),
    },
  ),
);
