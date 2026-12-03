import { Router } from "express";
import { startFishChallenge, submitFishChallenge } from "../controllers/fishController.js";
import { requireCsrf } from "../middleware/csrf.js";
import { challengeLimiter } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/requireAuth.js";

const fishRoutes = Router();

fishRoutes.use(requireAuth, challengeLimiter);
fishRoutes.get("/challenge", startFishChallenge);
fishRoutes.post("/submit", requireCsrf, submitFishChallenge);

export default fishRoutes;
