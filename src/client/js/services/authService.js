import { apiRequest } from "./apiClient.js";

export async function getCurrentPlayer() {
  const result = await apiRequest("/api/auth/me");
  return result.ok ? result.payload.player : null;
}

export async function registerPlayer(details) {
  return apiRequest("/api/auth/register", {
    method: "POST",
    body: details,
  });
}

export async function loginPlayer(details) {
  return apiRequest("/api/auth/login", {
    method: "POST",
    body: details,
  });
}

export async function resetPlayerPassword(details) {
  return apiRequest("/api/auth/reset-password", {
    method: "POST",
    body: details,
  });
}

export async function logoutPlayer() {
  return apiRequest("/api/auth/logout", { method: "POST" });
}
