import session from "express-session";
import { env } from "../config/env.js";
import { getDatabase } from "../database/index.js";
import { SqliteSessionStore } from "../database/sessionStore.js";

export function createSessionMiddleware() {
  if (env.isProduction && !env.sessionSecret) {
    throw new Error("SESSION_SECRET must be set in production.");
  }

  return session({
    name: "abyss.sid",
    secret: env.sessionSecret || "dev-only-insecure-session-secret",
    store: new SqliteSessionStore(getDatabase()),
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: env.isProduction,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  });
}
