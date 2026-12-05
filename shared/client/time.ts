import { DAY } from "../engine/index.ts";

const MINUTE = 60_000;
const MINUTES_PER_DAY = DAY / MINUTE;

export type TimeUnit = "days" | "hours" | "minutes";

export interface TimePart {
  unit: TimeUnit;
  value: number;
}

/**
 * Time left in at most two units, the largest first: 2 days 4 hours, 3 hours
 * 20 minutes, 12 minutes. Minutes round up, so 0 minutes means time is up.
 */
export function timeParts(ms: number): TimePart[] {
  const minutes = Math.max(0, Math.ceil(ms / MINUTE));
  const days = Math.floor(minutes / MINUTES_PER_DAY);
  const hours = Math.floor((minutes % MINUTES_PER_DAY) / 60);
  const parts: TimePart[] = days
    ? [
        { unit: "days", value: days },
        { unit: "hours", value: hours },
      ]
    : hours
      ? [
          { unit: "hours", value: hours },
          { unit: "minutes", value: minutes % 60 },
        ]
      : [{ unit: "minutes", value: minutes }];
  return parts.filter((part, i) => i === 0 || part.value > 0);
}

/** Time is getting short: under a quarter of the time per move, and under a day. */
export const isLow = (ms: number, days: number) => ms < Math.min((days * DAY) / 4, DAY);
