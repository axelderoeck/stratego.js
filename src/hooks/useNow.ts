import { useSyncExternalStore } from "react";

/** Time left shows minutes, so the clock may move in steps. */
const STEP = 15_000;

/** The time rounded down to a step, so every reader in one render sees the same value. */
const read = () => Math.floor(Date.now() / STEP) * STEP;

const listeners = new Set<() => void>();
let timer: number | undefined;
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = window.setInterval(notify, STEP / 3);
    document.addEventListener("visibilitychange", notify);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", notify);
  };
}

/** The current time (ms) in steps of 15 seconds, ticking only while something shows it. */
export const useNow = () => useSyncExternalStore(subscribe, read);
