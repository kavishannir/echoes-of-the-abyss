export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL COLLATE NOCASE,
  email TEXT NOT NULL COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (username),
  UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS player_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  player_level INTEGER NOT NULL DEFAULT 1 CHECK (player_level >= 1),
  experience INTEGER NOT NULL DEFAULT 0 CHECK (experience >= 0),
  total_score INTEGER NOT NULL DEFAULT 0,
  selected_difficulty TEXT NOT NULL DEFAULT 'normal'
    CHECK (selected_difficulty IN ('easy', 'normal', 'hard')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE,
  current_mission INTEGER NOT NULL DEFAULT 1 CHECK (current_mission BETWEEN 1 AND 5),
  lives INTEGER NOT NULL DEFAULT 3 CHECK (lives >= 0),
  oxygen INTEGER NOT NULL DEFAULT 100 CHECK (oxygen >= 0 AND oxygen <= 100),
  energy_fragments INTEGER NOT NULL DEFAULT 0 CHECK (energy_fragments >= 0 AND energy_fragments <= 5),
  completed_missions INTEGER NOT NULL DEFAULT 0 CHECK (completed_missions >= 0 AND completed_missions <= 5),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS mission_progress (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  mission_id INTEGER NOT NULL CHECK (mission_id BETWEEN 1 AND 5),
  status TEXT NOT NULL DEFAULT 'locked'
    CHECK (status IN ('locked', 'available', 'in_progress', 'completed')),
  score INTEGER NOT NULL DEFAULT 0,
  completed_at TEXT,
  UNIQUE (user_id, mission_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS player_decisions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  decision_key TEXT NOT NULL,
  decision_value TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, decision_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  achievement_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS player_achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  achievement_id INTEGER NOT NULL,
  unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, achievement_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS discovery_journal (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  discovery_type TEXT NOT NULL
    CHECK (discovery_type IN ('creature', 'treasure', 'clue', 'location', 'decision', 'mission')),
  discovery_key TEXT NOT NULL,
  description TEXT NOT NULL,
  discovered_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, discovery_type, discovery_key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mission_progress_user ON mission_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_player_decisions_user ON player_decisions(user_id);
CREATE INDEX IF NOT EXISTS idx_player_achievements_user ON player_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_discovery_journal_user ON discovery_journal(user_id);

CREATE TABLE IF NOT EXISTS sessions (
  sid TEXT PRIMARY KEY,
  sess TEXT NOT NULL,
  expire INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expire ON sessions(expire);
`;

export const ACHIEVEMENT_SEEDS = [
  {
    key: "first-discovery",
    name: "First Discovery",
    description: "Make your first discovery in the abyss.",
  },
  {
    key: "puzzle-master",
    name: "Puzzle Master",
    description: "Solve a Fish API scan.",
  },
  {
    key: "ocean-explorer",
    name: "Ocean Explorer",
    description: "Complete a full underwater mission.",
  },
  {
    key: "creature-rescuer",
    name: "Creature Rescuer",
    description: "Rescue a trapped marine creature.",
  },
  {
    key: "treasure-hunter",
    name: "Treasure Hunter",
    description: "Collect a hidden treasure.",
  },
  {
    key: "ancient-knowledge",
    name: "Ancient Knowledge",
    description: "Recover records of the lost civilization.",
  },
  {
    key: "power-restorer",
    name: "Power Restorer",
    description: "Restore the sunken power systems.",
  },
  {
    key: "guardian-of-the-abyss",
    name: "Guardian of the Abyss",
    description: "Restore the network while protecting the ocean.",
  },
];
