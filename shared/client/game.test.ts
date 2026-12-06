import { describe, expect, it } from "vitest";
import { CLASSIC, zoneSquares } from "../engine/index.ts";
import type { LastMove } from "../engine/index.ts";
import type { GameView } from "../protocol.ts";
import { arrivalOf, duelResult, outcomeOf, reasonKey, setupBoard, slideMs } from "./game.ts";

const move = (patch: Partial<LastMove> = {}): LastMove => ({
  side: "a",
  from: 60,
  to: 50,
  number: 5,
  battle: null,
  ...patch,
});

describe("game helpers", () => {
  it("tells the outcome from your side", () => {
    const view = (winner: "a" | "b" | null) =>
      ({ you: "a", result: { winner, reason: "banner" } }) as GameView;
    expect(outcomeOf(view("a"))).toBe("victory");
    expect(outcomeOf(view("b"))).toBe("defeat");
    expect(outcomeOf(view(null))).toBe("draw");
    expect(outcomeOf({ you: "a", result: null } as GameView)).toBeNull();
  });

  it("explains the result", () => {
    expect(reasonKey({ winner: "a", reason: "banner" }, "a")).toBe("game.over.reason.banner.won");
    expect(reasonKey({ winner: "a", reason: "resign" }, "b")).toBe("game.over.reason.resign.lost");
    expect(reasonKey({ winner: null, reason: "stalemate" }, "b")).toBe(
      "game.over.reason.stalemate",
    );
  });

  it("reads a fight from your side", () => {
    const fight = (outcome: "attacker" | "defender" | "both") =>
      move({ battle: { attacker: "captain", defender: "scout", outcome } });
    expect(duelResult(fight("attacker"), "a")).toBe("win");
    expect(duelResult(fight("attacker"), "b")).toBe("loss");
    expect(duelResult(fight("defender"), "b")).toBe("win");
    expect(duelResult(fight("both"), "a")).toBe("both");
    expect(duelResult(move(), "a")).toBeNull();
  });

  it("animates only new moves", () => {
    const still = { attacker: null, defender: null };
    expect(arrivalOf(move(), 4)).toEqual({ from: 60, to: 50, key: 5, ...still });
    expect(arrivalOf(move(), 5)).toBeNull();
    expect(arrivalOf(null, 0)).toBeNull();
  });

  it("slides an attacker that falls too, and keeps whoever fell until it arrives", () => {
    const fight = (outcome: "attacker" | "defender" | "both") =>
      arrivalOf(move({ battle: { attacker: "scout", defender: "mine", outcome } }), 0);
    const scout = { side: "a", kind: "scout" };
    const mine = { side: "b", kind: "mine" };
    expect(fight("attacker")).toMatchObject({ attacker: null, defender: mine });
    expect(fight("defender")).toMatchObject({ attacker: scout, defender: null });
    expect(fight("both")).toMatchObject({ attacker: scout, defender: mine });
  });

  it("takes longer to slide further", () => {
    expect(slideMs({ from: 60, to: 50 })).toBe(250);
    expect(slideMs({ from: 90, to: 10 })).toBe(600);
    expect(slideMs({ from: 60, to: 63 })).toBe(350);
  });

  it("builds the setup board with fog over a ready enemy", () => {
    const board = setupBoard(CLASSIC, "a", [{ square: 95, kind: "banner" }], true);
    expect(board[95]).toMatchObject({ side: "a", kind: "banner" });
    expect(zoneSquares(CLASSIC, "b").every((square) => board[square]?.kind === null)).toBe(true);
    expect(board.filter(Boolean)).toHaveLength(1 + 40);
    expect(setupBoard(CLASSIC, "b", [], false).every((square) => square === null)).toBe(true);
  });
});
