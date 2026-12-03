import { Router } from "express";
import { startHeartChallenge, submitHeartChallenge } from "../controllers/heartController.js";
import { requireCsrf } from "../middleware/csrf.js";
import { challengeLimiter } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/requireAuth.js";

const heartRoutes = Router();

heartRoutes.use(requireAuth, challengeLimiter);
heartRoutes.get("/challenge", startHeartChallenge);
heartRoutes.post("/submit", requireCsrf, submitHeartChallenge);

export default heartRoutes;
