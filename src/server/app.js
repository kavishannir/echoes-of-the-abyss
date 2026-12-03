import express from "express";
import helmet from "helmet";
import { paths } from "./config/env.js";
import { DatabaseError } from "./database/errors.js";
import { attachCsrf } from "./middleware/csrf.js";
import { createSessionMiddleware } from "./middleware/session.js";
import authRoutes from "./routes/authRoutes.js";
import fishRoutes from "./routes/fishRoutes.js";
import gameRoutes from "./routes/gameRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import heartRoutes from "./routes/heartRoutes.js";
import { HttpError } from "./utils/httpErrors.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'", "data:", "https://www.sanfoh.com", "https://sanfoh.com"],
          mediaSrc: ["'self'"],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
        },
      },
    }),
  );

  app.use(express.json({ limit: "16kb" }));
  app.use(express.urlencoded({ extended: false, limit: "16kb" }));
  app.use(createSessionMiddleware());
  app.use("/api", attachCsrf);

  app.use("/health", healthRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/heart", heartRoutes);
  app.use("/api/fish", fishRoutes);
  app.use("/api/game", gameRoutes);
  app.use("/assets", express.static(paths.publicDir));
  app.use(express.static(paths.clientDir));

  app.use((req, res) => {
    if (req.path.startsWith("/health") || req.path.startsWith("/api")) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.status(404).send("Page not found");
  });

  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError || err instanceof DatabaseError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }

    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  });

  return app;
}
