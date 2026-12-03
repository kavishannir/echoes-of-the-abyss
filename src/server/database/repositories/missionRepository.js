import { all, get, run } from "../query.js";

export function initialiseMissionsForUser(userId) {
  for (let missionId = 1; missionId <= 5; missionId += 1) {
    const status = missionId === 1 ? "available" : "locked";
    run(
      `
        INSERT INTO mission_progress (user_id, mission_id, status)
        VALUES (?, ?, ?)
      `,
      [userId, missionId, status],
    );
  }

  return listMissionsForUser(userId);
}

export function listMissionsForUser(userId) {
  return all(
    `
      SELECT * FROM mission_progress
      WHERE user_id = ?
      ORDER BY mission_id ASC
    `,
    [userId],
  );
}

export function findMissionForUser(userId, missionId) {
  return get(
    `
      SELECT * FROM mission_progress
      WHERE user_id = ? AND mission_id = ?
    `,
    [userId, missionId],
  );
}

export function setMissionStatus(userId, missionId, status, score = null) {
  run(
    `
      UPDATE mission_progress
      SET
        status = ?,
        score = COALESCE(?, score),
        completed_at = CASE WHEN ? = 'completed' THEN datetime('now') ELSE completed_at END
      WHERE user_id = ? AND mission_id = ?
    `,
    [status, score, status, userId, missionId],
  );
  return findMissionForUser(userId, missionId);
}
