import { env } from "../config/env.js";
import { HttpError } from "../utils/httpErrors.js";
import { fetchExternalJson, isHttpUrl, parseCount } from "../utils/externalApiClient.js";

export async function fetchFishChallenge() {
  const payload = await fetchExternalJson(env.fishApiUrl);
  return parseFishPayload(payload);
}

export function toPublicFishChallenge(challenge) {
  return {
    source: "fish",
    imageUrl: challenge.imageUrl,
    prompt: "Count the fish in this scan. Chests are not fish and should be ignored.",
  };
}

function parseFishPayload(payload) {
  const imageUrl = payload?.question;
  const expectedAnswer = parseCount(payload?.fish);

  if (!isHttpUrl(imageUrl) || expectedAnswer === null) {
    throw new HttpError("Fish API returned an unexpected response.", 502, "FISH_API_INVALID");
  }

  return {
    imageUrl,
    expectedAnswer,
    decoyCount: parseCount(payload?.chest),
  };
}
