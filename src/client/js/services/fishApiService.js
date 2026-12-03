import { apiRequest } from "./apiClient.js";

export async function requestFishChallenge() {
  const response = await apiRequest("/api/fish/challenge");

  if (!response.ok) {
    throw new Error(response.payload?.error || "The Fish challenge could not be loaded.");
  }

  return response.payload;
}

export async function submitFishAnswer(answer) {
  const response = await apiRequest("/api/fish/submit", {
    method: "POST",
    body: { answer },
  });

  if (!response.ok) {
    throw new Error(response.payload?.error || "The Fish answer could not be checked.");
  }

  return response.payload;
}
