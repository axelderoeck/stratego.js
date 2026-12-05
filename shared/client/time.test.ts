import { describe, expect, it } from "vitest";
import { DAY } from "../engine/index.ts";
import { isLow, timeParts } from "./time.ts";

const HOUR = DAY / 24;
const MINUTE = HOUR / 60;

describe("timeParts", () => {
  it("shows the two largest units", () => {
    expect(timeParts(2 * DAY + 4 * HOUR + 30 * MINUTE)).toEqual([
      { unit: "days", value: 2 },
      { unit: "hours", value: 4 },
    ]);
    expect(timeParts(3 * HOUR + 20 * MINUTE)).toEqual([
      { unit: "hours", value: 3 },
      { unit: "minutes", value: 20 },
    ]);
    expect(timeParts(12 * MINUTE)).toEqual([{ unit: "minutes", value: 12 }]);
  });

  it("leaves out a second unit of zero", () => {
    expect(timeParts(3 * DAY)).toEqual([{ unit: "days", value: 3 }]);
    expect(timeParts(HOUR)).toEqual([{ unit: "hours", value: 1 }]);
  });

  it("rounds minutes up, so only a clock that ran out shows zero", () => {
    expect(timeParts(1_000)).toEqual([{ unit: "minutes", value: 1 }]);
    expect(timeParts(59 * MINUTE + 1)).toEqual([{ unit: "hours", value: 1 }]);
    expect(timeParts(0)).toEqual([{ unit: "minutes", value: 0 }]);
    expect(timeParts(-5 * MINUTE)).toEqual([{ unit: "minutes", value: 0 }]);
  });
});

describe("isLow", () => {
  it("warns in the last quarter of the time, and never earlier than a day", () => {
    expect(isLow(7 * HOUR, 1)).toBe(false);
    expect(isLow(5 * HOUR, 1)).toBe(true);
    expect(isLow(19 * HOUR, 3)).toBe(false);
    expect(isLow(17 * HOUR, 3)).toBe(true);
    expect(isLow(25 * HOUR, 14)).toBe(false);
    expect(isLow(23 * HOUR, 14)).toBe(true);
  });
});
