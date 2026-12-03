import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { closeDatabase, initializeDatabase } from "../src/server/database/index.js";
import { DatabaseError } from "../src/server/database/errors.js";
import { checkDatabaseHealth } from "../src/server/database/health.js";
import { createPlayerIdentity } from "../src/server/database/playerIdentity.js";
import { all, run } from "../src/server/database/query.js";
import { unlockAchievement } from "../src/server/database/repositories/achievementRepository.js";
import { saveDecision } from "../src/server/database/repositories/decisionRepository.js";
import { addDiscovery, listDiscoveriesForUser } from "../src/server/database/repositories/journalRepository.js";
import { listMissionsForUser } from "../src/server/database/repositories/missionRepository.js";
import { findProfileByUserId } from "../src/server/database/repositories/profileRepository.js";
import { findProgressByUserId } from "../src/server/database/repositories/progressRepository.js";
import { deleteUserById } from "../src/server/database/repositories/userRepository.js";

function createTempDatabase() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "echoes-db-"));
  const filePath = path.join(directory, "test.sqlite");
  initializeDatabase(filePath);
  return directory;
}

test("creates all required tables and seeds achievements", () => {
  const directory = createTempDatabase();

  try {
    const tables = all(`
      SELECT name FROM sqlite_master
      WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
      ORDER BY name
    `).map((row) => row.name);

    assert.deepEqual(tables, [
      "achievements",
      "discovery_journal",
      "game_progress",
      "mission_progress",
      "player_achievements",
      "player_decisions",
      "player_profiles",
      "sessions",
      "users",
    ]);

    const achievements = all("SELECT achievement_key FROM achievements ORDER BY achievement_key");
    assert.equal(achievements.length, 8);
    assert.equal(checkDatabaseHealth().status, "ok");
  } finally {
    closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("creates a player identity with default game values", () => {
  const directory = createTempDatabase();

  try {
    const user = createPlayerIdentity({
      username: "explorer",
      email: "explorer@abyss.test",
      passwordHash: "not-a-real-hash",
    });

    const profile = findProfileByUserId(user.id);
    const progress = findProgressByUserId(user.id);
    const missions = listMissionsForUser(user.id);

    assert.equal(user.username, "explorer");
    assert.equal(profile.player_level, 1);
    assert.equal(profile.selected_difficulty, "normal");
    assert.equal(progress.lives, 3);
    assert.equal(progress.oxygen, 100);
    assert.equal(progress.energy_fragments, 0);
    assert.equal(progress.completed_missions, 0);
    assert.equal(missions[0].status, "available");
    assert.deepEqual(
      missions.slice(1).map((mission) => mission.status),
      ["locked", "locked", "locked", "locked"],
    );
  } finally {
    closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects a duplicate email", () => {
  const directory = createTempDatabase();

  try {
    createPlayerIdentity({
      username: "first",
      email: "shared@abyss.test",
      passwordHash: "hash-one",
    });

    assert.throws(
      () =>
        createPlayerIdentity({
          username: "second",
          email: "shared@abyss.test",
          passwordHash: "hash-two",
        }),
      (error) => error instanceof DatabaseError && error.code === "UNIQUE_CONSTRAINT",
    );
  } finally {
    closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects inserts that break foreign keys", () => {
  const directory = createTempDatabase();

  try {
    assert.throws(
      () => run("INSERT INTO player_profiles (user_id) VALUES (?)", [999]),
      (error) => error instanceof DatabaseError && error.code === "FOREIGN_KEY",
    );
  } finally {
    closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("stores decisions, achievements and journal entries for one player only", () => {
  const directory = createTempDatabase();

  try {
    const playerA = createPlayerIdentity({
      username: "alpha",
      email: "alpha@abyss.test",
      passwordHash: "hash-a",
    });
    const playerB = createPlayerIdentity({
      username: "bravo",
      email: "bravo@abyss.test",
      passwordHash: "hash-b",
    });

    saveDecision(playerA.id, "rescued_creature", "true");
    unlockAchievement(playerA.id, "first-discovery");
    unlockAchievement(playerA.id, "first-discovery");
    addDiscovery(playerA.id, {
      type: "creature",
      key: "trapped-ray",
      description: "A trapped ray was found in the coral.",
    });

    const playerADiscoveries = listDiscoveriesForUser(playerA.id);
    const playerBDiscoveries = listDiscoveriesForUser(playerB.id);
    const achievements = all(
      "SELECT * FROM player_achievements WHERE user_id = ?",
      [playerA.id],
    );

    assert.equal(playerADiscoveries.length, 1);
    assert.equal(playerBDiscoveries.length, 0);
    assert.equal(achievements.length, 1);

    deleteUserById(playerA.id);
    const leftover = all("SELECT * FROM discovery_journal WHERE user_id = ?", [playerA.id]);
    assert.equal(leftover.length, 0);
  } finally {
    closeDatabase();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
