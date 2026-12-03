import { getDatabase } from "./connection.js";
import { ACHIEVEMENT_SEEDS, SCHEMA_SQL } from "./schema.js";

export function migrate() {
  const db = getDatabase();
  db.exec(SCHEMA_SQL);

  const insertAchievement = db.prepare(`
    INSERT OR IGNORE INTO achievements (achievement_key, name, description)
    VALUES (@key, @name, @description)
  `);
  const updateAchievement = db.prepare(`
    UPDATE achievements
    SET name = @name, description = @description
    WHERE achievement_key = @key
  `);

  const seed = db.transaction(() => {
    for (const achievement of ACHIEVEMENT_SEEDS) {
      insertAchievement.run(achievement);
      updateAchievement.run(achievement);
    }
  });

  seed();
}
