import { all, get, run } from "../query.js";

export function findDiscovery(userId, type, key) {
  return get(
    `
      SELECT * FROM discovery_journal
      WHERE user_id = ? AND discovery_type = ? AND discovery_key = ?
    `,
    [userId, type, key],
  );
}

export function addDiscovery(userId, { type, key, description }) {
  run(
    `
      INSERT OR IGNORE INTO discovery_journal (
        user_id,
        discovery_type,
        discovery_key,
        description
      )
      VALUES (?, ?, ?, ?)
    `,
    [userId, type, key, description],
  );

  return listDiscoveriesForUser(userId);
}

export function listDiscoveriesForUser(userId) {
  return all(
    `
      SELECT * FROM discovery_journal
      WHERE user_id = ?
      ORDER BY discovered_at ASC
    `,
    [userId],
  );
}
