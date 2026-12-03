import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { env } from "../config/env.js";

let db = null;

export function openDatabase(filePath = env.databasePath) {
  if (db) {
    db.close();
    db = null;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });

  db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  return db;
}

export function getDatabase() {
  if (!db) {
    throw new Error("Database has not been initialised.");
  }

  return db;
}

export function closeDatabase() {
  if (!db) {
    return;
  }

  db.close();
  db = null;
}
