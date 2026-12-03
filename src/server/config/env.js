import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");

dotenv.config({ path: path.join(rootDir, ".env") });

const nodeEnv = process.env.NODE_ENV || "development";

export const env = {
  nodeEnv,
  port: Number.parseInt(process.env.PORT, 10) || 3000,
  sessionSecret: process.env.SESSION_SECRET || "",
  isProduction: nodeEnv === "production",
  databasePath: path.resolve(rootDir, process.env.DATABASE_PATH || "data/game.sqlite"),
  heartApiUrl: process.env.HEART_API_URL || "http://marcconrad.com/uob/heart/api.php",
  fishApiUrl: process.env.FISH_API_URL || "http://marcconrad.com/uob/fish/api.php",
  externalApiTimeoutMs: Number.parseInt(process.env.EXTERNAL_API_TIMEOUT_MS, 10) || 8000,
  externalApiRetries: Number.parseInt(process.env.EXTERNAL_API_RETRIES, 10) || 2,
  externalApiRetryDelayMs: Number.parseInt(process.env.EXTERNAL_API_RETRY_DELAY_MS, 10) || 300,
};

export const paths = {
  rootDir,
  clientDir: path.join(rootDir, "src", "client"),
  publicDir: path.join(rootDir, "public"),
};
