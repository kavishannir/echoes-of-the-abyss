import { findProfileByUserId } from "../database/repositories/profileRepository.js";
import { findProgressByUserId } from "../database/repositories/progressRepository.js";
import { findUserById } from "../database/repositories/userRepository.js";

export function toPublicPlayer(user, profile, progress) {
  return {
    id: user.id,
    username: user.username,
    playerLevel: profile.player_level,
    experience: profile.experience,
    totalScore: profile.total_score,
    difficulty: profile.selected_difficulty,
    lives: progress.lives,
    oxygen: progress.oxygen,
    energyFragments: progress.energy_fragments,
    completedMissions: progress.completed_missions,
    currentMission: progress.current_mission,
  };
}

export function getPublicPlayerById(userId) {
  const user = findUserById(userId);

  if (!user) {
    return null;
  }

  return toPublicPlayer(user, findProfileByUserId(userId), findProgressByUserId(userId));
}
