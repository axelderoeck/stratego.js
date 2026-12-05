import type { Side } from "../engine/index.ts";

/** A seat this device holds in a game, with the token to get back in. */
export interface Seat {
  code: string;
  side: Side;
  token: string;
  /** Last visit, in ms. */
  at: number;
}

/** How many games a device remembers. */
export const SEATS_KEPT = 30;

/** The seats with this one first: most recent visit first, each game once. */
export const withSeat = (seats: Seat[], seat: Omit<Seat, "at">, at: number): Seat[] =>
  [{ ...seat, at }, ...seats.filter((s) => s.code !== seat.code)].slice(0, SEATS_KEPT);

export const withoutSeat = (seats: Seat[], code: string) =>
  seats.filter((seat) => seat.code !== code);
