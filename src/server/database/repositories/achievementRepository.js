import { all, get, run } from "../query.js";

export function findAchievementByKey(achievementKey) {
  return get("SELECT * FROM achievements WHERE achievement_key = ?", [achievementKey]);
}

export function unlockAchievement(userId, achievementKey) {
  const achievement = findAchievementByKey(achievementKey);

  if (!achievement) {
    return null;
  }

  run(
    `
      INSERT OR IGNORE INTO player_achievements (user_id, achievement_id)
      VALUES (?, ?)
    `,
    [userId, achievement.id],
  );

  return listAchievementsForUser(userId);
}

export function listAchievementsForUser(userId) {
  return all(
    `
      SELECT
        achievements.achievement_key,
        achievements.name,
        achievements.description,
        player_achievements.unlocked_at
      FROM player_achievements
      INNER JOIN achievements ON achievements.id = player_achievements.achievement_id
      WHERE player_achievements.user_id = ?
      ORDER BY player_achievements.unlocked_at ASC
    `,
    [userId],
  );
}
