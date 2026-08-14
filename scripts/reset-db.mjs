import Database from "better-sqlite3";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const databasePath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(projectRoot, "data", "trial-booking.db");
const dataDirectory = path.dirname(databasePath);
const schemaPath = path.join(projectRoot, "src", "db", "schema.sql");
const seedPath = path.join(projectRoot, "src", "db", "seed.sql");

mkdirSync(dataDirectory, { recursive: true });

for (const suffix of ["", "-shm", "-wal"]) {
  rmSync(`${databasePath}${suffix}`, { force: true });
}

const database = new Database(databasePath);

try {
  database.pragma("foreign_keys = ON");
  database.pragma("journal_mode = WAL");
  database.pragma("busy_timeout = 5000");
  database.exec(readFileSync(schemaPath, "utf8"));
  database.exec("BEGIN IMMEDIATE");

  try {
    database.exec(readFileSync(seedPath, "utf8"));
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }

  const summary = database
    .prepare(
      `
      SELECT
        tc.title,
        tc.capacity,
        COUNT(b.id) AS confirmed_students
      FROM trial_classes AS tc
      LEFT JOIN bookings AS b
        ON b.trial_class_id = tc.id
       AND b.status = 'confirmed'
      GROUP BY tc.id
      ORDER BY tc.starts_at
    `,
    )
    .all();

  console.log(`Reset SQLite database at ${databasePath}`);
  console.table(summary);
} finally {
  database.close();
}
