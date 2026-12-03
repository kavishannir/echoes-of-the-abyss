import { apiRequest } from "./apiClient.js";

export async function startMissionDive(missionId) {
  const response = await apiRequest(`/api/game/missions/${missionId}/start`, {
    method: "POST",
    body: {},
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The dive could not be started.");
  }

  return response.payload;
}

export async function completeMission(missionId) {
  const response = await apiRequest(`/api/game/missions/${missionId}/complete`, {
    method: "POST",
    body: {},
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The mission could not be saved.");
  }

  return response.payload;
}

export async function saveDecision(key, value) {
  const response = await apiRequest("/api/game/decisions", {
    method: "POST",
    body: { key, value },
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The decision could not be saved.");
  }

  return response.payload;
}

export async function reportLifeLost() {
  const response = await apiRequest("/api/game/life-lost", {
    method: "POST",
    body: {},
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The life could not be updated.");
  }

  return response.payload;
}

export async function claimReward(key) {
  const response = await apiRequest("/api/game/reward", {
    method: "POST",
    body: { key },
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The treasure could not be saved.");
  }

  return response.payload;
}

export async function loadExpedition() {
  const response = await apiRequest("/api/game/expedition");

  if (!response.ok) {
    throw new Error(response.payload?.error || "The expedition could not be loaded.");
  }

  return response.payload;
}

export async function unlockForgottenEntrance() {
  const response = await apiRequest("/api/game/missions/1/unlock-entrance", {
    method: "POST",
    body: {},
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The entrance could not be unlocked.");
  }

  return response.payload;
}
