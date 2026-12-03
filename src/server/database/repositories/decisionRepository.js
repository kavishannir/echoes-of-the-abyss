import { all, get, run } from "../query.js";

export function saveDecision(userId, decisionKey, decisionValue) {
  run(
    `
      INSERT INTO player_decisions (user_id, decision_key, decision_value)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, decision_key)
      DO UPDATE SET decision_value = excluded.decision_value
    `,
    [userId, decisionKey, decisionValue],
  );

  return findDecision(userId, decisionKey);
}

export function findDecision(userId, decisionKey) {
  return get(
    `
      SELECT * FROM player_decisions
      WHERE user_id = ? AND decision_key = ?
    `,
    [userId, decisionKey],
  );
}

export function listDecisionsForUser(userId) {
  return all("SELECT * FROM player_decisions WHERE user_id = ?", [userId]);
}
