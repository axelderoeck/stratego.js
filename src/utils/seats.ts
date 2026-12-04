import type { Side } from "@shared/engine";

/** A seat this device holds in a game, with the token to get back in. */
export interface Seat {
  code: string;
  side: Side;
  token: string;
  /** Last visit, in ms. */
  at: number;
}

const KEY = "fogline:seats";
const KEEP = 8;

function read(): Seat[] {
  try {
    const seats = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(seats) ? seats : [];
  } catch {
    return [];
  }
}

function write(seats: Seat[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(seats.slice(0, KEEP)));
  } catch {
    // Storage blocked: the player can still rejoin while this tab stays open.
  }
}

export const getSeat = (code: string) => read().find((seat) => seat.code === code) ?? null;

/** Most recent first. */
export const recentSeats = () => read();

export function saveSeat(seat: Omit<Seat, "at">) {
  write([{ ...seat, at: Date.now() }, ...read().filter((s) => s.code !== seat.code)]);
}

export function forgetSeat(code: string) {
  write(read().filter((seat) => seat.code !== code));
}
