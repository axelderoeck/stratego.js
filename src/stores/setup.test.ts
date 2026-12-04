import { beforeEach, describe, expect, it, vi } from "vitest";

// The store keeps drafts in localStorage; a Map is enough for these tests.
const storage = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
});

const { setupActions, syncSetup, useSetup } = await import("./setup");
const { at } = await import("@shared/engine/testing");
const { ARMY_SIZE } = await import("@shared/engine");

const setupView = { code: "ABCDE", you: "a", phase: "setup", previousSetup: null } as const;

describe("setup draft", () => {
  beforeEach(() => {
    storage.clear();
    useSetup.setState({ code: null, placements: [], picked: null, selected: null });
    syncSetup(setupView as never);
  });

  it("places a picked kind on empty squares of the zone only", () => {
    setupActions.pick("scout");
    setupActions.tap(at("A5"));
    setupActions.tap(at("A1"));
    expect(useSetup.getState().placements).toEqual([{ square: at("A1"), kind: "scout" }]);
    expect(useSetup.getState().picked).toBe("scout");
  });

  it("drops the picked kind once the tray runs out of it", () => {
    setupActions.pick("banner");
    setupActions.tap(at("A1"));
    expect(useSetup.getState().picked).toBeNull();
  });

  it("swaps two placed pieces and moves one to an empty square", () => {
    setupActions.pick("banner");
    setupActions.tap(at("A1"));
    setupActions.pick("spy");
    setupActions.tap(at("B1"));
    setupActions.tap(at("A1"));
    setupActions.tap(at("B1"));
    expect(useSetup.getState().placements).toEqual([
      { square: at("B1"), kind: "banner" },
      { square: at("A1"), kind: "spy" },
    ]);
    setupActions.tap(at("A1"));
    setupActions.tap(at("C1"));
    expect(useSetup.getState().placements).toContainEqual({ square: at("C1"), kind: "spy" });
  });

  it("replaces a placed piece with a picked kind and ignores kinds that ran out", () => {
    setupActions.pick("banner");
    setupActions.tap(at("A1"));
    setupActions.pick("banner");
    expect(useSetup.getState().picked).toBeNull();
    setupActions.pick("mine");
    setupActions.tap(at("A1"));
    expect(useSetup.getState().placements).toEqual([{ square: at("A1"), kind: "mine" }]);
  });

  it("sends a selected piece back to the tray", () => {
    setupActions.pick("banner");
    setupActions.tap(at("A1"));
    setupActions.tap(at("A1"));
    setupActions.remove();
    expect(useSetup.getState().placements).toEqual([]);
  });

  it("fills the rest at random and keeps the draft for this game", () => {
    setupActions.fill();
    expect(useSetup.getState().placements).toHaveLength(ARMY_SIZE);
    expect(JSON.parse(storage.get("fogline:draft:ABCDE")!)).toHaveLength(ARMY_SIZE);
  });

  it("drops the draft when the battle starts", () => {
    setupActions.fill();
    syncSetup({ ...setupView, phase: "battle" } as never);
    expect(useSetup.getState().code).toBeNull();
    expect(storage.has("fogline:draft:ABCDE")).toBe(false);
  });
});
