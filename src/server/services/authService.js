import bcrypt from "bcryptjs";
import { createPlayerIdentity } from "../database/playerIdentity.js";
import {
  findUserByEmail,
  findUserByUsername,
  updatePasswordHash,
} from "../database/repositories/userRepository.js";
import { HttpError } from "../utils/httpErrors.js";
import { getPublicPlayerById } from "./playerView.js";

const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DUMMY_HASH = bcrypt.hashSync("invalid-password-placeholder", 10);

export async function registerPlayer({ username, email, password, confirmPassword }) {
  const cleanUsername = String(username || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  validateNewAccount({
    username: cleanUsername,
    email: cleanEmail,
    password: cleanPassword,
    confirmPassword,
  });

  if (findUserByUsername(cleanUsername)) {
    throw new HttpError("That username is already taken.", 409, "USERNAME_TAKEN");
  }

  if (findUserByEmail(cleanEmail)) {
    throw new HttpError("That email is already registered.", 409, "EMAIL_TAKEN");
  }

  const passwordHash = await bcrypt.hash(cleanPassword, 12);
  const user = createPlayerIdentity({
    username: cleanUsername,
    email: cleanEmail,
    passwordHash,
  });

  return getPublicPlayerById(user.id);
}

export async function authenticatePlayer({ username, password }) {
  const cleanUsername = String(username || "").trim();
  const cleanPassword = String(password || "");

  if (!cleanUsername || cleanPassword.length < 8) {
    throw new HttpError("Enter your username and password.", 400, "INVALID_LOGIN");
  }

  const user = findUserByUsername(cleanUsername);
  const passwordHash = user?.password_hash || DUMMY_HASH;
  const passwordMatches = await bcrypt.compare(cleanPassword, passwordHash);

  if (!user || !passwordMatches) {
    throw new HttpError("Invalid username or password.", 401, "INVALID_CREDENTIALS");
  }

  return getPublicPlayerById(user.id);
}

export async function resetPlayerPassword({ username, password, confirmPassword }) {
  const cleanUsername = String(username || "").trim();
  const cleanPassword = String(password || "");

  if (!USERNAME_PATTERN.test(cleanUsername)) {
    throw new HttpError("Enter the username for this account.", 400, "INVALID_USERNAME");
  }

  if (cleanPassword.length < 8 || cleanPassword.length > 72) {
    throw new HttpError("Password must be between 8 and 72 characters.", 400, "INVALID_PASSWORD");
  }

  if (confirmPassword !== cleanPassword) {
    throw new HttpError("Passwords do not match.", 400, "PASSWORD_MISMATCH");
  }

  const user = findUserByUsername(cleanUsername);

  if (!user) {
    throw new HttpError("No account found for that username.", 404, "USER_NOT_FOUND");
  }

  const passwordHash = await bcrypt.hash(cleanPassword, 12);
  updatePasswordHash(user.id, passwordHash);
  return { username: user.username };
}

function validateNewAccount({ username, email, password, confirmPassword }) {
  if (username.includes("@")) {
    throw new HttpError("Username cannot be an email address.", 400, "INVALID_USERNAME");
  }

  if (!USERNAME_PATTERN.test(username)) {
    throw new HttpError(
      "Username must be 3 to 20 letters, numbers, or underscores.",
      400,
      "INVALID_USERNAME",
    );
  }

  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError("Enter a valid email address.", 400, "INVALID_EMAIL");
  }

  if (password.length < 8 || password.length > 72) {
    throw new HttpError("Password must be between 8 and 72 characters.", 400, "INVALID_PASSWORD");
  }

  if (confirmPassword !== undefined && confirmPassword !== password) {
    throw new HttpError("Passwords do not match.", 400, "PASSWORD_MISMATCH");
  }
}
