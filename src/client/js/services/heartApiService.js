import { apiRequest } from "./apiClient.js";

export async function requestHeartChallenge() {
  const response = await apiRequest("/api/heart/challenge");

  if (!response.ok) {
    throw new Error(response.payload?.error || "The Heart challenge could not be loaded.");
  }

  return response.payload;
}

export async function submitHeartAnswer(answer) {
  const response = await apiRequest("/api/heart/submit", {
    method: "POST",
    body: { answer },
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The Heart answer could not be checked.");
  }

  return response.payload;
}
