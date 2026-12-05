import { BOT_SIDE } from "../protocol.ts";
import { fieldOfRoom, phaseOf, viewOf } from "../room.ts";
import type { Action, Room } from "../room.ts";
import { chooseMove } from "./play.ts";
import { botSetup } from "./setup.ts";

/** Whether the computer has its part to play: set up, move, or agree to a rematch. */
export function botTurn(room: Room) {
  if (!room.bot) return false;
  const phase = phaseOf(room);
  if (phase === "setup") return !room.setups[BOT_SIDE];
  if (phase === "battle") return room.game?.turn === BOT_SIDE;
  return room.rematch.length > 0 && !room.rematch.includes(BOT_SIDE);
}

/** Whether the last move was a fight, which the player should get to see before the computer plays. */
export const afterFight = (room: Room) =>
  phaseOf(room) === "battle" && Boolean(room.game?.lastMove?.battle);

/** What the computer does now, or null when it is not its turn. */
export function botAction(room: Room, random = Math.random): Action | null {
  if (!room.bot || !botTurn(room)) return null;
  const field = fieldOfRoom(room);
  const phase = phaseOf(room);
  if (phase === "setup") {
    return { t: "ready", setup: botSetup(field, room.army, BOT_SIDE, random) };
  }
  if (phase === "over") return { t: "rematch" };
  const view = viewOf(room, BOT_SIDE, { a: true, b: true });
  const step = chooseMove(field, view, room.bot.moved, random);
  return step && { t: "move", ...step };
}
