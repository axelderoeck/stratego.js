import { beforeEach, describe, expect, it, vi } from "vitest";

// The store keeps drafts in localStorage; a Map is enough for these tests.
const storage = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
});

const { setupActions, syncSetup, useSetup } = await import("./setup");
const { CLASSIC_ARMY } = await import("@shared/engine");

const setupView = {
  code: "ABCDE",
  you: "a",
  phase: "setup",
  previousSetup: null,
  map: "meadow",
  army: CLASSIC_ARMY,
} as const;

describe("setup store", () => {
  beforeEach(() => {
    storage.clear();
    useSetup.setState({ code: null, placements: [], picked: null, selected: null });
    syncSetup(setupView as never);
  });

  it("fills the rest at random and keeps the draft for this game", () => {
    setupActions.fill();
    expect(useSetup.getState().placements).toHaveLength(40);
    expect(JSON.parse(storage.get("fogline:draft:ABCDE")!)).toHaveLength(40);
  });

  it("sets up the army of the game, on as many rows as it needs", () => {
    const army = { ...CLASSIC_ARMY, scout: 18 };
    syncSetup({ ...setupView, code: "BIGGG", map: "caravanRoad", army } as never);
    setupActions.fill();
    expect(useSetup.getState().placements).toHaveLength(50);
    expect(useSetup.getState().field.zoneRows).toBe(5);
  });

  it("drops the draft when the battle starts", () => {
    setupActions.fill();
    syncSetup({ ...setupView, phase: "battle" } as never);
    expect(useSetup.getState().code).toBeNull();
    expect(storage.has("fogline:draft:ABCDE")).toBe(false);
  });
});
