import { env } from "../config/env.js";
import { checkDatabaseHealth } from "../database/health.js";

export function getHealth(_req, res) {
  const database = checkDatabaseHealth();
  const isHealthy = database.status === "ok";

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? "ok" : "degraded",
    service: "echoes-of-the-abyss",
    environment: env.nodeEnv,
    database: database.status,
    timestamp: new Date().toISOString(),
  });
}
