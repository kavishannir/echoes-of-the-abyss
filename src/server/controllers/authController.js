import { authenticatePlayer, registerPlayer, resetPlayerPassword } from "../services/authService.js";
import { rotateCsrfToken } from "../middleware/csrf.js";

export function getCsrfToken(req, res) {
  res.status(200).json({ csrfToken: req.session.csrfToken });
}

export async function register(req, res, next) {
  try {
    const player = await registerPlayer(req.body);
    await establishSession(req, player.id);
    res.status(201).json({
      player,
      csrfToken: req.session.csrfToken,
      message: "Account created.",
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const player = await authenticatePlayer(req.body);
    await establishSession(req, player.id);
    res.status(200).json({
      player,
      csrfToken: req.session.csrfToken,
      message: "Logged in.",
    });
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const result = await resetPlayerPassword(req.body);
    res.status(200).json({
      message: "Password updated. Login with your new password.",
      username: result.username,
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res, next) {
  req.session.destroy((error) => {
    if (error) {
      next(error);
      return;
    }

    res.clearCookie("abyss.sid");
    res.status(200).json({ message: "Logged out." });
  });
}

export function currentPlayer(req, res) {
  res.status(200).json({ player: req.player });
}

function establishSession(req, userId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      req.session.userId = userId;
      rotateCsrfToken(req);
      req.session.save((saveError) => {
        if (saveError) {
          reject(saveError);
          return;
        }

        resolve();
      });
    });
  });
}
