/*
 * Time per move, as in daily correspondence play: each player gets a number
 * of days for every move, the clock starts over after each move, and whoever
 * runs out of time loses. Setting up gets the same time.
 */

export const DAY = 24 * 60 * 60 * 1000;

/** The time per move a game can have, in days. */
export const DAYS_PER_MOVE = [1, 2, 3, 5, 7, 14] as const;

export type DaysPerMove = (typeof DAYS_PER_MOVE)[number];

export const DEFAULT_DAYS: DaysPerMove = 3;

export const isDays = (value: unknown): value is DaysPerMove =>
  DAYS_PER_MOVE.includes(value as DaysPerMove);

/** When a clock that started at `since` (ms) runs out. */
export const deadlineOf = (since: number, days: number) => since + days * DAY;
