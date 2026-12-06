import { describe, expect, it } from "vitest";
import { backOf, fromHere } from "./back";

describe("backOf", () => {
  it("has no way back without a parent", () => {
    expect(backOf(fromHere("/online"), undefined)).toBeNull();
  });

  it("goes back through history to the screen the player came from", () => {
    expect(backOf(fromHere("/games"), "/")).toEqual({ to: "/games", pop: true });
  });

  it("goes up to the parent when the screen was opened from outside the app", () => {
    expect(backOf(null, "/online")).toEqual({ to: "/online", pop: false });
    expect(backOf({ other: 1 }, "/")).toEqual({ to: "/", pop: false });
  });
});
