import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import nl from "./nl.json";

export const LANGUAGES = ["en", "nl"] as const;
export type Language = (typeof LANGUAGES)[number];

/** Language names are shown in their own language, so they are not translated. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", nl: "Nederlands" };

/** The saved language, else the browser's, else English. Read before React mounts. */
function initialLanguage(): Language {
  try {
    const saved = JSON.parse(localStorage.getItem("fogline:settings") ?? "{}");
    if (LANGUAGES.includes(saved.state?.language)) return saved.state.language;
  } catch {
    // No storage: fall through to the browser language.
  }
  return navigator.language.toLowerCase().startsWith("nl") ? "nl" : "en";
}

/** The language the app starts in. */
export const startLanguage = initialLanguage();
document.documentElement.lang = startLanguage;

void i18n.use(initReactI18next).init({
  lng: startLanguage,
  fallbackLng: "en",
  resources: { en: { translation: en }, nl: { translation: nl } },
  interpolation: { escapeValue: false },
});

export default i18n;
