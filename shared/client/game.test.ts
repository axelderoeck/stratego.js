import { describe, expect, it } from "vitest";
import { ARMY_SIZE, CLASSIC, zoneSquares } from "../engine/index.ts";
import type { LastMove } from "../engine/index.ts";
import type { GameView } from "../protocol.ts";
import { arrivalOf, duelResult, outcomeOf, reasonKey, setupBoard } from "./game.ts";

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

  it("animates only new moves whose piece still stands", () => {
    expect(arrivalOf(move(), 4)).toEqual({ from: 60, to: 50, key: 5 });
    expect(arrivalOf(move(), 5)).toBeNull();
    expect(arrivalOf(null, 0)).toBeNull();
    const lost = move({ battle: { attacker: "scout", defender: "mine", outcome: "defender" } });
    expect(arrivalOf(lost, 0)).toBeNull();
  });

  it("builds the setup board with fog over a ready enemy", () => {
    const board = setupBoard(CLASSIC, "a", [{ square: 95, kind: "banner" }], true);
    expect(board[95]).toMatchObject({ side: "a", kind: "banner" });
    expect(zoneSquares(CLASSIC, "b").every((square) => board[square]?.kind === null)).toBe(true);
    expect(board.filter(Boolean)).toHaveLength(1 + ARMY_SIZE);
    expect(setupBoard(CLASSIC, "b", [], false).every((square) => square === null)).toBe(true);
  });
});
