import { closeDatabase, getDatabase, openDatabase } from "./connection.js";
import { migrate } from "./migrate.js";

export function initializeDatabase(filePath) {
  const db = openDatabase(filePath);
  migrate();
  return db;
}

export { closeDatabase, getDatabase };
