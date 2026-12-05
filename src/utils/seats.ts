import { withSeat, withoutSeat } from "@shared/client/seats";
import type { Seat } from "@shared/client/seats";

const KEY = "fogline:seats";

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
    localStorage.setItem(KEY, JSON.stringify(seats));
  } catch {
    // Storage blocked: the player can still rejoin while this tab stays open.
  }
}

export const getSeat = (code: string) => read().find((seat) => seat.code === code) ?? null;

/** Most recent first. */
export const recentSeats = () => read();

export const saveSeat = (seat: Omit<Seat, "at">) => write(withSeat(read(), seat, Date.now()));

export const forgetSeat = (code: string) => write(withoutSeat(read(), code));
