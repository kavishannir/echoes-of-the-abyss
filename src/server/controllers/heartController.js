import { fetchHeartChallenge, toPublicHeartChallenge } from "../services/heartApiService.js";
import { parseSubmittedAnswer, saveSession } from "../utils/externalApiClient.js";
import { HttpError } from "../utils/httpErrors.js";

export async function startHeartChallenge(req, res, next) {
  try {
    const challenge = await fetchHeartChallenge();
    req.session.heartChallenge = {
      expectedAnswer: challenge.expectedAnswer,
      issuedAt: Date.now(),
    };
    await saveSession(req);
    res.status(200).json(toPublicHeartChallenge(challenge));
  } catch (error) {
    next(error);
  }
}

export async function submitHeartChallenge(req, res, next) {
  try {
    const stored = req.session.heartChallenge;

    if (!stored) {
      throw new HttpError("No Heart challenge is active. Request a new relic first.", 409, "NO_CHALLENGE");
    }

    const answer = parseSubmittedAnswer(req.body?.answer);
    const correct = answer === stored.expectedAnswer;

    if (correct) {
      delete req.session.heartChallenge;
      if (req.session.diveActive) {
        req.session.heartSolvedAt = Date.now();
      }
      await saveSession(req);
    }

    res.status(200).json({
      correct,
      message: correct
        ? "The relic accepted your reading."
        : "That count is not correct. Try again or request a new relic.",
    });
  } catch (error) {
    next(error);
  }
}
