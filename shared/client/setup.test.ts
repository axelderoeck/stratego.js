import { describe, expect, it } from "vitest";
import { CLASSIC, CLASSIC_ARMY } from "../engine/index.ts";
import type { PieceKind } from "../engine/index.ts";
import { at, seeded } from "../engine/testing.ts";
import { fillDraft, pickKind, removeSelected, tapSquare } from "./setup.ts";
import type { Draft } from "./setup.ts";

type Step = (draft: Draft) => Draft;
const pick =
  (kind: PieceKind): Step =>
  (draft) =>
    pickKind(draft, kind);
const tap =
  (name: string): Step =>
  (draft) =>
    tapSquare(draft, at(name));

/** Side a's draft after these steps, from an empty one. */
const run = (...steps: Step[]) =>
  steps.reduce((draft, step) => step(draft), {
    side: "a",
    field: CLASSIC,
    army: CLASSIC_ARMY,
    placements: [],
    picked: null,
    selected: null,
  } as Draft);

describe("setup draft", () => {
  it("places a picked kind on empty squares of the zone only", () => {
    const draft = run(pick("scout"), tap("A5"), tap("A1"));
    expect(draft.placements).toEqual([{ square: at("A1"), kind: "scout" }]);
    expect(draft.picked).toBe("scout");
  });

  it("drops the picked kind once the tray runs out of it", () => {
    expect(run(pick("banner"), tap("A1")).picked).toBeNull();
  });

  it("swaps two placed pieces and moves one to an empty square", () => {
    const swapped = run(pick("banner"), tap("A1"), pick("spy"), tap("B1"), tap("A1"), tap("B1"));
    expect(swapped.placements).toEqual([
      { square: at("B1"), kind: "banner" },
      { square: at("A1"), kind: "spy" },
    ]);
    const moved = [tap("A1"), tap("C1")].reduce((draft, step) => step(draft), swapped);
    expect(moved.placements).toContainEqual({ square: at("C1"), kind: "spy" });
  });

  it("replaces a placed piece with a picked kind and ignores kinds that ran out", () => {
    const draft = run(pick("banner"), tap("A1"), pick("banner"));
    expect(draft.picked).toBeNull();
    const replaced = [pick("mine"), tap("A1")].reduce((d, step) => step(d), draft);
    expect(replaced.placements).toEqual([{ square: at("A1"), kind: "mine" }]);
  });

  it("sends a selected piece back to the tray", () => {
    const draft = run(pick("banner"), tap("A1"), tap("A1"), removeSelected);
    expect(draft.placements).toEqual([]);
  });

  it("fills the rest at random around what is placed", () => {
    const draft = run(pick("banner"), tap("A1"), (d) => fillDraft(d, seeded(1)));
    expect(draft.placements).toHaveLength(40);
    expect(draft.placements).toContainEqual({ square: at("A1"), kind: "banner" });
  });

  it("places only the pieces of the game's army", () => {
    const army = { ...CLASSIC_ARMY, spy: 0, scout: 1 };
    const draft = run((d) => ({ ...d, army }), pick("spy"), pick("scout"), tap("A1"), tap("B1"));
    expect(draft.picked).toBeNull();
    expect(draft.placements).toEqual([{ square: at("A1"), kind: "scout" }]);
    expect(fillDraft(draft, seeded(1)).placements).toHaveLength(32);
  });
});
