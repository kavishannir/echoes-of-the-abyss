import crypto from "node:crypto";

export function attachCsrf(req, _res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  }

  next();
}

export function requireCsrf(req, res, next) {
  const sent = req.get("x-csrf-token");

  if (!sent || sent !== req.session.csrfToken) {
    res.status(403).json({ error: "Invalid security token. Refresh and try again." });
    return;
  }

  next();
}

export function rotateCsrfToken(req) {
  req.session.csrfToken = crypto.randomBytes(32).toString("hex");
  return req.session.csrfToken;
}
