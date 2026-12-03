import {
  claimReward,
  completeMission,
  getExpedition,
  recordDecision,
  registerLifeLost,
  startMissionDive,
  unlockForgottenEntrance,
} from "../services/gameService.js";
import { saveSession } from "../utils/externalApiClient.js";

export function expedition(req, res) {
  res.status(200).json(getExpedition(req.player.id));
}

export async function startDive(req, res, next) {
  try {
    const missionId = Number.parseInt(req.params.missionId, 10);
    const result = startMissionDive(req.player.id, missionId, req.session);
    await saveSession(req);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function finishDive(req, res, next) {
  try {
    const missionId = Number.parseInt(req.params.missionId, 10);
    const result = completeMission(req.player.id, missionId, req.session);
    await saveSession(req);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function saveDiveDecision(req, res, next) {
  try {
    const result = recordDecision(req.player.id, req.session, req.body?.key, req.body?.value);
    await saveSession(req);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function lifeLost(req, res, next) {
  try {
    res.status(200).json(registerLifeLost(req.player.id));
  } catch (error) {
    next(error);
  }
}

export async function reward(req, res, next) {
  try {
    const result = claimReward(req.player.id, req.session, req.body?.key);
    await saveSession(req);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function unlockEntrance(req, res, next) {
  try {
    const result = unlockForgottenEntrance(req.player.id, req.session);
    await saveSession(req);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}
