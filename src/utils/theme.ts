import { useSettings, type ThemeChoice } from "@/stores/settings";

const darkQuery = () => matchMedia("(prefers-color-scheme: dark)");

export const isDark = (choice: ThemeChoice) =>
  choice === "dark" || (choice === "system" && darkQuery().matches);

/** Switch the page theme and make the browser and status bar match it. */
export function applyTheme(choice: ThemeChoice) {
  document.documentElement.classList.toggle("dark", isDark(choice));
  const background = getComputedStyle(document.body).backgroundColor;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", toRgb(background));
}

/** Call `onChange` when the system switches between light and dark. */
export function watchSystemTheme(onChange: () => void) {
  const query = darkQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Keep the page theme in step with the setting, and with the system while it is "system". */
export function startThemeSync() {
  const apply = () => applyTheme(useSettings.getState().theme);
  apply();
  useSettings.subscribe((state, previous) => {
    if (state.theme !== previous.theme) apply();
  });
  watchSystemTheme(apply);
}

/** theme-color needs a plain color; the canvas turns oklch into rgb. */
function toRgb(color: string) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return color;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return `rgb(${r}, ${g}, ${b})`;
}
