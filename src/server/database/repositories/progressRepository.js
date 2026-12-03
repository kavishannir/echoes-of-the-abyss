import { get, run } from "../query.js";

export function createProgressForUser(userId) {
  run("INSERT INTO game_progress (user_id) VALUES (?)", [userId]);
  return findProgressByUserId(userId);
}

export function findProgressByUserId(userId) {
  return get("SELECT * FROM game_progress WHERE user_id = ?", [userId]);
}

export function loseOneLife(userId) {
  const current = findProgressByUserId(userId);
  const lives = Math.max(0, current.lives - 1);
  run(
    `
      UPDATE game_progress
      SET lives = ?, oxygen = 100, updated_at = datetime('now')
      WHERE user_id = ?
    `,
    [lives, userId],
  );
  return findProgressByUserId(userId);
}

export function restoreLives(userId) {
  run(
    `
      UPDATE game_progress
      SET lives = 3, oxygen = 100, updated_at = datetime('now')
      WHERE user_id = ?
    `,
    [userId],
  );
  return findProgressByUserId(userId);
}

export function awardMissionProgress(userId, nextMission) {
  run(
    `
      UPDATE game_progress
      SET
        energy_fragments = MIN(5, energy_fragments + 1),
        completed_missions = MIN(5, completed_missions + 1),
        current_mission = MAX(current_mission, ?),
        oxygen = 100,
        updated_at = datetime('now')
      WHERE user_id = ?
    `,
    [nextMission, userId],
  );
  return findProgressByUserId(userId);
}

export function completeFirstMission(userId) {
  run(
    `
      UPDATE game_progress
      SET
        energy_fragments = MIN(5, energy_fragments + 1),
        completed_missions = MIN(5, completed_missions + 1),
        current_mission = MAX(current_mission, 2),
        oxygen = 100,
        updated_at = datetime('now')
      WHERE user_id = ?
    `,
    [userId],
  );
  return findProgressByUserId(userId);
}
