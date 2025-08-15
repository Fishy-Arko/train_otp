import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dbFile = process.env.DATABASE_FILE || path.join(process.cwd(), "data.sqlite3");
const firstTime = !fs.existsSync(dbFile);

const db = new Database(dbFile);

if (firstTime) {
  db.pragma("journal_mode = WAL");
}

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  email TEXT PRIMARY KEY,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otps (
  email TEXT,
  code TEXT,
  expires_at INTEGER,
  attempts INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS trains (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  number TEXT,
  name TEXT,
  origin TEXT,
  destination TEXT,
  departure_time TEXT,
  arrival_time TEXT,
  base_fare INTEGER
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  email TEXT,
  train_id INTEGER,
  travel_date TEXT,
  passenger_name TEXT,
  seat_class TEXT,
  seat_no TEXT,
  payment_status TEXT DEFAULT 'PENDING',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
`);

export default db;
