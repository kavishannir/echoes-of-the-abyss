import { Router } from "express";
import {
  expedition,
  finishDive,
  lifeLost,
  reward,
  saveDiveDecision,
  startDive,
  unlockEntrance,
} from "../controllers/gameController.js";
import { requireCsrf } from "../middleware/csrf.js";
import { challengeLimiter } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/requireAuth.js";

const gameRoutes = Router();

gameRoutes.use(requireAuth, challengeLimiter);
gameRoutes.get("/expedition", expedition);
gameRoutes.post("/life-lost", requireCsrf, lifeLost);
gameRoutes.post("/decisions", requireCsrf, saveDiveDecision);
gameRoutes.post("/reward", requireCsrf, reward);
gameRoutes.post("/missions/:missionId/start", requireCsrf, startDive);
gameRoutes.post("/missions/:missionId/complete", requireCsrf, finishDive);
gameRoutes.post("/missions/1/unlock-entrance", requireCsrf, unlockEntrance);

export default gameRoutes;
