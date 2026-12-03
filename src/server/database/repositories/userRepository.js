import { get, run } from "../query.js";

export function createUser({ username, email, passwordHash }) {
  const result = run(
    `
      INSERT INTO users (username, email, password_hash)
      VALUES (?, ?, ?)
    `,
    [username, email, passwordHash],
  );

  return findUserById(result.lastInsertRowid);
}

export function findUserById(id) {
  return get("SELECT * FROM users WHERE id = ?", [id]);
}

export function findUserByEmail(email) {
  return get("SELECT * FROM users WHERE email = ?", [email]);
}

export function findUserByUsername(username) {
  return get("SELECT * FROM users WHERE username = ?", [username]);
}

export function findUserByEmailOrUsername(identity) {
  return get(
    `
      SELECT * FROM users
      WHERE email = ? OR username = ?
    `,
    [identity, identity],
  );
}

export function updatePasswordHash(userId, passwordHash) {
  return run("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, userId]);
}

export function deleteUserById(id) {
  return run("DELETE FROM users WHERE id = ?", [id]);
}
