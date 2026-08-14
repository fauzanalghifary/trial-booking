import "server-only";

import Database from "better-sqlite3";
import path from "node:path";

const databasePath =
  process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "trial-booking.db");

const globalForDatabase = globalThis as typeof globalThis & {
  trialBookingDatabase?: Database.Database;
};

function openDatabase() {
  const database = new Database(databasePath);
  database.pragma("foreign_keys = ON");
  database.pragma("journal_mode = WAL");
  database.pragma("busy_timeout = 5000");
  return database;
}

export function getDatabase(): Database.Database {
  if (!globalForDatabase.trialBookingDatabase) {
    globalForDatabase.trialBookingDatabase = openDatabase();
  }

  return globalForDatabase.trialBookingDatabase;
}
