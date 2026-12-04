import { DatabaseSync } from "node:sqlite";

/**
 * Forward-only schema migrations. Each runs once, in order, inside a
 * transaction. Never edit a shipped entry: add a new one.
 */
const MIGRATIONS: ((db: DatabaseSync) => void)[] = [
  (db) =>
    db.exec(`
      CREATE TABLE rooms (
        code TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        updated_at INTEGER NOT NULL
      );
      CREATE INDEX rooms_updated_at ON rooms (updated_at);
    `),
];

export const SCHEMA_VERSION = MIGRATIONS.length;

/** Open (or create) the database and bring its schema up to date. */
export function openDatabase(file: string) {
  const db = new DatabaseSync(file);
  if (file !== ":memory:") db.exec("PRAGMA journal_mode = WAL");
  migrate(db);
  return db;
}

export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function schemaVersion(db: DatabaseSync) {
  const row = db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get() as
    { value: string } | undefined;
  return Number(row?.value ?? 0);
}

function migrate(db: DatabaseSync) {
  db.exec("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
  for (let version = schemaVersion(db); version < MIGRATIONS.length; version++) {
    transaction(db, () => {
      MIGRATIONS[version](db);
      db.prepare(
        "INSERT INTO meta (key, value) VALUES ('schema_version', ?) " +
          "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
      ).run(String(version + 1));
    });
  }
}
