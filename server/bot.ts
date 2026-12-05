import type { Rooms } from "./rooms.ts";

/** How long the computer waits before it plays, so its answer does not come in a flash (ms). */
export const BOT_DELAY = 900;
/** After a fight it waits this many times longer, so the player sees how the fight went first. */
const AFTER_FIGHT = 3.5;

/**
 * Plays the computer's seat in every game against the computer. After each
 * change to a room it does its part, a setup, a move or a rematch, after a
 * short pause. Rooms decides what that is (shared/bot).
 */
export class BotPlayer {
  private rooms: Rooms;
  private delay: number;
  private timers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor(rooms: Rooms, delay = BOT_DELAY) {
    this.rooms = rooms;
    this.delay = delay;
    rooms.subscribe((code) => this.wake(code));
  }

  /** Play in this room soon, when it is the computer's turn there. */
  wake(code: string) {
    const waiting = this.rooms.botWaiting(code);
    if (this.timers.has(code) || !waiting) return;
    const delay = waiting === "fight" ? this.delay * AFTER_FIGHT : this.delay;
    const timer = setTimeout(() => {
      this.timers.delete(code);
      this.rooms.playBot(code);
    }, delay);
    this.timers.set(code, timer);
  }

  close() {
    for (const timer of this.timers.values()) clearTimeout(timer);
    this.timers.clear();
  }
}
