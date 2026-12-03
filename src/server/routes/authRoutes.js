import { Router } from "express";
import {
  currentPlayer,
  getCsrfToken,
  login,
  logout,
  register,
  resetPassword,
} from "../controllers/authController.js";
import { requireCsrf } from "../middleware/csrf.js";
import { authLimiter } from "../middleware/rateLimit.js";
import { requireAuth } from "../middleware/requireAuth.js";

const authRoutes = Router();

authRoutes.get("/csrf", getCsrfToken);
authRoutes.get("/me", requireAuth, currentPlayer);
authRoutes.post("/register", authLimiter, requireCsrf, register);
authRoutes.post("/login", authLimiter, requireCsrf, login);
authRoutes.post("/reset-password", authLimiter, requireCsrf, resetPassword);
authRoutes.post("/logout", requireCsrf, logout);

export default authRoutes;
