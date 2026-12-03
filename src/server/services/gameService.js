import { transaction } from "../database/query.js";
import { listAchievementsForUser, unlockAchievement } from "../database/repositories/achievementRepository.js";
import { saveDecision, findDecision, listDecisionsForUser } from "../database/repositories/decisionRepository.js";
import { addDiscovery, findDiscovery, listDiscoveriesForUser } from "../database/repositories/journalRepository.js";
import {
  findMissionForUser,
  listMissionsForUser,
  setMissionStatus,
} from "../database/repositories/missionRepository.js";
import { addScoreAndExperience } from "../database/repositories/profileRepository.js";
import {
  awardMissionProgress,
  completeFirstMission,
  findProgressByUserId,
  loseOneLife,
  restoreLives,
} from "../database/repositories/progressRepository.js";
import { HttpError } from "../utils/httpErrors.js";
import { getPublicPlayerById } from "./playerView.js";

export const MISSION_CATALOG = [
  { id: 1, name: "The Forgotten Entrance", blurb: "Swim east, read the tablet, and scan the fish lock." },
  { id: 2, name: "The Living Ocean", blurb: "Rescue the trapped ray, then count the fish. Ignore the chests." },
  { id: 3, name: "The Echo Chamber", blurb: "Avoid the vents, read the symbol, and scan the fish." },
  { id: 4, name: "The Sunken Core", blurb: "Light both generators. A rescued ray opens a shorter current." },
  { id: 5, name: "The Last Signal", blurb: "Scan the final school and wake the reactor." },
];

const COMPLETION = {
  2: {
    score: 300,
    xp: 100,
    achievements: ["ocean-explorer"],
    discovery: ["mission", "living-ocean", "Recovered the second fragment from the living reef."],
  },
  3: {
    score: 300,
    xp: 100,
    achievements: ["ancient-knowledge", "puzzle-master"],
    discovery: ["mission", "echo-chamber", "Recovered the third fragment from the echo chamber."],
  },
  4: {
    score: 350,
    xp: 120,
    achievements: ["power-restorer"],
    discovery: ["mission", "sunken-core", "Restored the sunken core and took the fourth fragment."],
  },
  5: {
    score: 400,
    xp: 160,
    achievements: [],
    discovery: ["mission", "last-signal", "Reached the last signal and woke the reactor."],
  },
};

function decisionMap(userId) {
  const saved = {};
  for (const row of listDecisionsForUser(userId)) {
    saved[row.decision_key] = row.decision_value;
  }
  return saved;
}

function endingFor(decisions) {
  const rescued = decisions["rescued-creature"] === "yes";
  const symbol = decisions["found-symbol"] === "yes";

  if (rescued && symbol) {
    return {
      key: "guardian",
      title: "The Guardian of the Abyss",
      text: "You restored the reactor and kept the living ocean safe. The ray's current and the chamber symbol changed the ending.",
      achievement: "guardian-of-the-abyss",
    };
  }

  if (rescued || symbol) {
    return {
      key: "restored",
      title: "The Restored Civilization",
      text: "The five fragments are home. The ancient network glows again beneath the sea.",
      achievement: "power-restorer",
    };
  }

  return {
    key: "lost-signal",
    title: "The Lost Signal",
    text: "The reactor answers, but the ocean does not. You missed the ray and the symbol, so the signal fades.",
    achievement: null,
  };
}

export function getExpedition(userId) {
  const decisions = decisionMap(userId);
  const rows = listMissionsForUser(userId);
  return {
    player: getPublicPlayerById(userId),
    decisions,
    missions: MISSION_CATALOG.map((mission) => {
      const row = rows.find((item) => item.mission_id === mission.id);
      return {
        ...mission,
        status: row?.status || "locked",
        score: row?.score || 0,
      };
    }),
    journal: listDiscoveriesForUser(userId),
    achievements: listAchievementsForUser(userId),
  };
}

export function startMissionDive(userId, missionId, session) {
  if (!Number.isInteger(missionId) || missionId < 1 || missionId > 5) {
    throw new HttpError("That mission does not exist.", 404, "MISSION_MISSING");
  }

  const mission = findMissionForUser(userId, missionId);

  if (!mission) {
    throw new HttpError("Mission data was not found.", 404, "MISSION_MISSING");
  }

  if (mission.status === "locked") {
    throw new HttpError("Finish the earlier dive before this one opens.", 409, "MISSION_LOCKED");
  }

  if (mission.status === "available") {
    setMissionStatus(userId, missionId, "in_progress");
  }

  let revived = false;
  if (findProgressByUserId(userId).lives <= 0) {
    restoreLives(userId);
    revived = true;
  }

  session.diveActive = true;
  session.diveMissionId = missionId;
  session.heartSolvedAt = null;
  session.fishSolvedAt = null;

  return {
    alreadyComplete: mission.status === "completed",
    revived,
    player: getPublicPlayerById(userId),
    decisions: decisionMap(userId),
  };
}

export function recordDecision(userId, session, key, value) {
  const allowed = {
    "rescued-creature": ["yes"],
    "found-symbol": ["yes"],
    "generator-left": ["yes"],
    "generator-right": ["yes"],
  };

  if (!session?.diveActive) {
    throw new HttpError("Start a dive before recording a decision.", 409, "DIVE_REQUIRED");
  }

  if (!allowed[key] || !allowed[key].includes(value)) {
    throw new HttpError("That decision cannot be saved.", 400, "INVALID_DECISION");
  }

  saveDecision(userId, key, value);

  if (key === "rescued-creature") {
    unlockAchievement(userId, "creature-rescuer");
    addDiscovery(userId, {
      type: "decision",
      key: "rescued-creature",
      description: "Freed the trapped ray. The ocean will remember.",
    });
  }

  if (key === "found-symbol") {
    addDiscovery(userId, {
      type: "clue",
      key: "chamber-symbol",
      description: "The chamber symbol matches the reactor's last signal.",
    });
  }

  return { player: getPublicPlayerById(userId), decisions: decisionMap(userId) };
}

export function registerLifeLost(userId) {
  const progress = loseOneLife(userId);
  return {
    gameOver: progress.lives <= 0,
    player: getPublicPlayerById(userId),
  };
}

export function claimReward(userId, session, key) {
  if (!session?.diveActive) {
    throw new HttpError("Start a dive before collecting treasure.", 409, "DIVE_REQUIRED");
  }

  if (key !== "reef-chest") {
    throw new HttpError("That reward is not available.", 400, "INVALID_REWARD");
  }

  if (findDiscovery(userId, "treasure", key)) {
    return { alreadyClaimed: true, player: getPublicPlayerById(userId) };
  }

  addDiscovery(userId, {
    type: "treasure",
    key,
    description: "Opened a hidden reef chest.",
  });
  addScoreAndExperience(userId, 150, 20);
  unlockAchievement(userId, "treasure-hunter");
  return { alreadyClaimed: false, player: getPublicPlayerById(userId) };
}

function assertPuzzleReady(missionId, session, userId) {
  if (missionId === 2 && !session.fishSolvedAt) {
    throw new HttpError("Count the living fish before taking this fragment.", 409, "SCAN_REQUIRED");
  }

  if (missionId === 3 && !session.fishSolvedAt) {
    throw new HttpError("Count the chamber fish before taking this fragment.", 409, "SCAN_REQUIRED");
  }

  if (missionId === 4) {
    const left = findDecision(userId, "generator-left");
    const right = findDecision(userId, "generator-right");
    if (left?.decision_value !== "yes" || right?.decision_value !== "yes") {
      throw new HttpError("Light both generators before taking this fragment.", 409, "GENERATORS_REQUIRED");
    }
    const rescued = findDecision(userId, "rescued-creature")?.decision_value === "yes";
    if (!rescued && !session.fishSolvedAt) {
      throw new HttpError("Without the ray, the core still needs a fish scan.", 409, "SCAN_REQUIRED");
    }
  }

  if (missionId === 5 && !session.fishSolvedAt) {
    throw new HttpError("Scan the final school before waking the reactor.", 409, "SCAN_REQUIRED");
  }
}

export function completeMission(userId, missionId, session) {
  if (!session?.diveActive || session.diveMissionId !== missionId) {
    throw new HttpError("Start this dive before finishing it.", 409, "DIVE_REQUIRED");
  }

  if (missionId < 2 || missionId > 5) {
    throw new HttpError("Use the entrance unlock for mission 1.", 400, "WRONG_ROUTE");
  }

  const existing = findMissionForUser(userId, missionId);
  if (!existing) {
    throw new HttpError("Mission data was not found.", 404, "MISSION_MISSING");
  }
  if (existing.status !== "completed") {
    assertPuzzleReady(missionId, session, userId);
  }

  const result = transaction(() => {
    const mission = findMissionForUser(userId, missionId);
    const decisions = decisionMap(userId);

    if (mission.status === "completed") {
      return {
        alreadyComplete: true,
        ending: missionId === 5 ? endingFor(decisions) : null,
        player: getPublicPlayerById(userId),
      };
    }

    const reward = COMPLETION[missionId];
    setMissionStatus(userId, missionId, "completed", reward.score);
    if (missionId < 5) {
      setMissionStatus(userId, missionId + 1, "available");
    }
    awardMissionProgress(userId, Math.min(5, missionId + 1));
    addScoreAndExperience(userId, reward.score, reward.xp);
    for (const achievement of reward.achievements) {
      unlockAchievement(userId, achievement);
    }
    addDiscovery(userId, {
      type: reward.discovery[0],
      key: reward.discovery[1],
      description: reward.discovery[2],
    });

    let ending = null;
    if (missionId === 5) {
      ending = endingFor(decisions);
      saveDecision(userId, "ending", ending.key);
      if (ending.achievement) {
        unlockAchievement(userId, ending.achievement);
      }
    }

    return {
      alreadyComplete: false,
      ending,
      player: getPublicPlayerById(userId),
    };
  });

  session.diveActive = false;
  return result;
}

export function unlockForgottenEntrance(userId, session) {
  if (!session?.diveActive || session.diveMissionId !== 1) {
    throw new HttpError("Start the dive before unlocking the entrance.", 409, "DIVE_REQUIRED");
  }

  if (!session.fishSolvedAt) {
    throw new HttpError("Scan the fish lock during this dive first.", 409, "SCAN_REQUIRED");
  }

  const result = transaction(() => {
    const mission = findMissionForUser(userId, 1);

    if (mission.status === "completed") {
      return {
        alreadyComplete: true,
        player: getPublicPlayerById(userId),
      };
    }

    setMissionStatus(userId, 1, "completed", 300);
    setMissionStatus(userId, 2, "available");
    completeFirstMission(userId);
    addScoreAndExperience(userId, 300, 120);
    unlockAchievement(userId, "puzzle-master");
    unlockAchievement(userId, "ocean-explorer");
    unlockAchievement(userId, "first-discovery");
    addDiscovery(userId, {
      type: "mission",
      key: "forgotten-entrance",
      description: "Unlocked the forgotten entrance.",
    });

    return {
      alreadyComplete: false,
      player: getPublicPlayerById(userId),
    };
  });

  session.diveActive = false;
  return result;
}
