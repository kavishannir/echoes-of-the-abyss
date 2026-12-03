import { get, run } from "../query.js";

export function createProfileForUser(userId) {
  run("INSERT INTO player_profiles (user_id) VALUES (?)", [userId]);
  return findProfileByUserId(userId);
}

export function findProfileByUserId(userId) {
  return get("SELECT * FROM player_profiles WHERE user_id = ?", [userId]);
}

export function addScoreAndExperience(userId, score, experience) {
  run(
    `
      UPDATE player_profiles
      SET
        total_score = total_score + ?,
        experience = experience + ?,
        player_level = MAX(player_level, MIN(5, 1 + ((experience + ?) / 100))),
        updated_at = datetime('now')
      WHERE user_id = ?
    `,
    [score, experience, experience, userId],
  );
  return findProfileByUserId(userId);
}
