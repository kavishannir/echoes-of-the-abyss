import { env } from "../config/env.js";
import { HttpError } from "../utils/httpErrors.js";
import { fetchExternalJson, isHttpUrl, parseCount } from "../utils/externalApiClient.js";

export async function fetchHeartChallenge() {
  const payload = await fetchExternalJson(env.heartApiUrl);
  return parseHeartPayload(payload);
}

export function toPublicHeartChallenge(challenge) {
  return {
    source: "heart",
    imageUrl: challenge.imageUrl,
    prompt: "Count the hearts in this relic. Carrots are decoys and should be ignored.",
  };
}

function parseHeartPayload(payload) {
  const imageUrl = payload?.question;
  const expectedAnswer = parseCount(payload?.solution);

  if (!isHttpUrl(imageUrl) || expectedAnswer === null) {
    throw new HttpError("Heart API returned an unexpected response.", 502, "HEART_API_INVALID");
  }

  return {
    imageUrl,
    expectedAnswer,
    decoyCount: parseCount(payload?.carrots),
  };
}
