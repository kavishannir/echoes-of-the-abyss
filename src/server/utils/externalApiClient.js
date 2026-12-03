import { env } from "../config/env.js";
import { HttpError } from "./httpErrors.js";

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function withJsonOutput(url) {
  const parsed = new URL(url);
  if (!parsed.searchParams.has("out")) {
    parsed.searchParams.set("out", "json");
  }
  return parsed.toString();
}

function toHttpError(error) {
  if (error instanceof HttpError) {
    return error;
  }

  if (error?.name === "AbortError") {
    return new HttpError("The external API timed out.", 504, "API_TIMEOUT");
  }

  return new HttpError("The external API is unavailable.", 502, "API_UNAVAILABLE");
}

export async function fetchExternalJson(url, options = {}) {
  const timeoutMs = options.timeoutMs ?? env.externalApiTimeoutMs;
  const retries = options.retries ?? env.externalApiRetries;
  const retryDelayMs = options.retryDelayMs ?? env.externalApiRetryDelayMs;
  const requestUrl = withJsonOutput(url);
  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(requestUrl, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new HttpError(`The external API returned ${response.status}.`, 502, "API_UNAVAILABLE");
      }

      return await response.json();
    } catch (error) {
      lastError = toHttpError(error);

      if (attempt < retries) {
        await wait(retryDelayMs * (attempt + 1));
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError;
}

export function isHttpUrl(value) {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function parseCount(value) {
  if (typeof value === "number" && Number.isInteger(value)) {
    return value;
  }

  if (typeof value === "string" && /^-?\d+$/.test(value.trim())) {
    return Number.parseInt(value, 10);
  }

  return null;
}

export function parseSubmittedAnswer(value) {
  const answer = parseCount(value);

  if (answer === null || answer < 0 || answer > 99) {
    throw new HttpError("Enter a whole number between 0 and 99.", 400, "INVALID_ANSWER");
  }

  return answer;
}

export function saveSession(req) {
  return new Promise((resolve, reject) => {
    req.session.save((error) => (error ? reject(error) : resolve()));
  });
}
