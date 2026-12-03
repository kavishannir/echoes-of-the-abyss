import { fetchFishChallenge, toPublicFishChallenge } from "../services/fishApiService.js";
import { parseSubmittedAnswer, saveSession } from "../utils/externalApiClient.js";
import { HttpError } from "../utils/httpErrors.js";

export async function startFishChallenge(req, res, next) {
  try {
    const challenge = await fetchFishChallenge();
    req.session.fishChallenge = {
      expectedAnswer: challenge.expectedAnswer,
      issuedAt: Date.now(),
    };
    await saveSession(req);
    res.status(200).json(toPublicFishChallenge(challenge));
  } catch (error) {
    next(error);
  }
}

export async function submitFishChallenge(req, res, next) {
  try {
    const stored = req.session.fishChallenge;

    if (!stored) {
      throw new HttpError("No Fish challenge is active. Request a new scan first.", 409, "NO_CHALLENGE");
    }

    const answer = parseSubmittedAnswer(req.body?.answer);
    const correct = answer === stored.expectedAnswer;

    if (correct) {
      delete req.session.fishChallenge;
      if (req.session.diveActive) {
        req.session.fishSolvedAt = Date.now();
      }
      await saveSession(req);
    }

    res.status(200).json({
      correct,
      message: correct
        ? "The scan matched the living school."
        : "That count is not correct. Try again or request a new scan.",
    });
  } catch (error) {
    next(error);
  }
}
