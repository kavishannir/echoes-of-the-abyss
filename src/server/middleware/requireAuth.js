import { HttpError } from "../utils/httpErrors.js";
import { getPublicPlayerById } from "../services/playerView.js";

export function requireAuth(req, res, next) {
  if (!req.session?.userId) {
    next(new HttpError("Login required.", 401, "UNAUTHENTICATED"));
    return;
  }

  const player = getPublicPlayerById(req.session.userId);

  if (!player) {
    req.session.destroy(() => {
      next(new HttpError("Login required.", 401, "UNAUTHENTICATED"));
    });
    return;
  }

  req.player = player;
  next();
}
