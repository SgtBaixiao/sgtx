import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import * as schema from "./schema";
import { applyMigrations } from "./migrate";

export type AppDatabase = BetterSQLite3Database<typeof schema>;

export interface DatabaseHandle {
  db: AppDatabase;
  sqlite: Database.Database;
  close: () => void;
}

export function createDatabaseHandle(dbPath: string): DatabaseHandle {
  if (dbPath !== ":memory:") {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }
  const sqlite = new Database(dbPath);
  applyMigrations(sqlite);
  const db = drizzle(sqlite, { schema });
  return {
    db,
    sqlite,
    close: () => sqlite.close(),
  };
}

const globalForDb = globalThis as unknown as {
  __sgtxDbHandle?: DatabaseHandle;
};

export function getDbPath(): string {
  return process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "db", "sgtx.db");
}

export function getDbHandle(): DatabaseHandle {
  if (!globalForDb.__sgtxDbHandle) {
    globalForDb.__sgtxDbHandle = createDatabaseHandle(getDbPath());
  }
  return globalForDb.__sgtxDbHandle;
}

export function getDb(): AppDatabase {
  return getDbHandle().db;
}
