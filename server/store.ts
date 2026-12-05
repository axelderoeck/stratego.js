import type { DatabaseSync } from "node:sqlite";
import { upgradeRoom } from "../shared/room.ts";
import type { Room } from "../shared/room.ts";

/** Rooms by code: kept in memory, written through to SQLite on every change. */
export class RoomStore {
  private cache = new Map<string, Room>();
  private db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  get(code: string): Room | null {
    const cached = this.cache.get(code);
    if (cached) return cached;
    const row = this.db.prepare("SELECT data FROM rooms WHERE code = ?").get(code) as
      { data: string } | undefined;
    if (!row) return null;
    const room = upgradeRoom(JSON.parse(row.data) as Room);
    this.cache.set(code, room);
    return room;
  }

  has(code: string) {
    return this.get(code) !== null;
  }

  save(room: Room) {
    this.cache.set(room.code, room);
    this.db
      .prepare(
        "INSERT INTO rooms (code, data, updated_at) VALUES (?, ?, ?) " +
          "ON CONFLICT(code) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at",
      )
      .run(room.code, JSON.stringify(room), room.updatedAt);
  }

  /** Delete rooms nobody touched since `before` (ms). Returns how many went. */
  prune(before: number) {
    for (const [code, room] of this.cache) {
      if (room.updatedAt < before) this.cache.delete(code);
    }
    return Number(this.db.prepare("DELETE FROM rooms WHERE updated_at < ?").run(before).changes);
  }
}
