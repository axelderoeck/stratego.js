import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

// Older Safari has no unprefixed API, where the element is undefined rather than null.
const isFullscreen = () => Boolean(document.fullscreenElement);

/** Leaves full screen, if the page is in it. */
export function exitFullscreen() {
  if (isFullscreen()) document.exitFullscreen().catch(() => {});
}

function toggle() {
  if (isFullscreen()) exitFullscreen();
  // The browser may still refuse; then nothing changes.
  else document.documentElement.requestFullscreen().catch(() => {});
}

/**
 * Whether the whole page fills the screen, and a toggle for it. Not every
 * browser allows it: iPhones do not, iPads and other devices do.
 */
export function useFullscreen() {
  const active = useSyncExternalStore(subscribe, isFullscreen);
  return { active, toggle, supported: Boolean(document.fullscreenEnabled) };
}
