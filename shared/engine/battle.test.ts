import { describe, expect, it } from "vitest";
import { fight } from "./battle.ts";

describe("fight", () => {
  it("lets the stronger piece win", () => {
    expect(fight("captain", "sergeant")).toBe("attacker");
    expect(fight("scout", "general")).toBe("defender");
  });

  it("removes both pieces when they are equal", () => {
    expect(fight("major", "major")).toBe("both");
    expect(fight("scout", "scout")).toBe("both");
    expect(fight("spy", "spy")).toBe("both");
  });

  it("lets a spy that strikes first beat the commander", () => {
    expect(fight("spy", "commander")).toBe("attacker");
    expect(fight("commander", "spy")).toBe("attacker");
    expect(fight("spy", "general")).toBe("defender");
  });

  it("lets only a sapper clear a mine", () => {
    expect(fight("sapper", "mine")).toBe("attacker");
    expect(fight("commander", "mine")).toBe("defender");
    expect(fight("scout", "mine")).toBe("defender");
  });

  it("lets any piece take the banner", () => {
    expect(fight("spy", "banner")).toBe("attacker");
    expect(fight("scout", "banner")).toBe("attacker");
  });
});
