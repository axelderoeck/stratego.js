import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { SCHEMA_VERSION, openDatabase, schemaVersion } from "./db.ts";

describe("openDatabase", () => {
  it("migrates a new database to the current schema", () => {
    expect(schemaVersion(openDatabase(":memory:"))).toBe(SCHEMA_VERSION);
  });

  it("opens an existing database without running migrations again", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "fogline-db-"));
    try {
      const file = path.join(dir, "test.db");
      const first = openDatabase(file);
      first.prepare("INSERT INTO rooms (code, data, updated_at) VALUES ('ABCDE', '{}', 1)").run();
      first.close();
      const second = openDatabase(file);
      expect(schemaVersion(second)).toBe(SCHEMA_VERSION);
      expect(second.prepare("SELECT COUNT(*) AS n FROM rooms").get()).toEqual({ n: 1 });
      second.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
