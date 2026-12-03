import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../src/server/app.js";
import { closeDatabase, initializeDatabase } from "../src/server/database/index.js";

function readCookie(response, previous = "") {
  const parts =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [response.headers.get("set-cookie")].filter(Boolean);

  if (!parts.length) {
    return previous;
  }

  return parts.map((item) => item.split(";")[0]).join("; ");
}

async function startTestServer() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "echoes-auth-"));
  initializeDatabase(path.join(directory, "auth.sqlite"));
  const app = createApp();
  const server = await new Promise((resolve) => {
    const started = app.listen(0, "127.0.0.1", () => resolve(started));
  });
  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    directory,
    async close() {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      closeDatabase();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

async function request(baseUrl, path, { method = "GET", body, cookies, csrfToken } = {}) {
  const headers = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  if (cookies) {
    headers.Cookie = cookies;
  }

  if (csrfToken) {
    headers["X-CSRF-Token"] = csrfToken;
  }

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  return {
    status: response.status,
    payload: await response.json().catch(() => null),
    cookies: readCookie(response, cookies),
  };
}

async function getCsrf(baseUrl, cookies = "") {
  const result = await request(baseUrl, "/api/auth/csrf", { cookies });
  return {
    token: result.payload.csrfToken,
    cookies: result.cookies,
  };
}

const explorer = {
  username: "Kavishan",
  email: "kavishan@gmail.com",
  password: "abyss123",
  confirmPassword: "abyss123",
};

test("registers a player, rejects duplicates, and restores the session", async () => {
  const server = await startTestServer();

  try {
    let csrf = await getCsrf(server.baseUrl);

    const unauthorised = await request(server.baseUrl, "/api/auth/me", {
      cookies: csrf.cookies,
    });
    assert.equal(unauthorised.status, 401);

    const missingCsrf = await request(server.baseUrl, "/api/auth/register", {
      method: "POST",
      cookies: csrf.cookies,
      body: explorer,
    });
    assert.equal(missingCsrf.status, 403);

    const created = await request(server.baseUrl, "/api/auth/register", {
      method: "POST",
      cookies: csrf.cookies,
      csrfToken: csrf.token,
      body: explorer,
    });

    assert.equal(created.status, 201);
    assert.equal(created.payload.player.username, "Kavishan");
    assert.equal(created.payload.player.lives, 3);
    assert.equal(created.payload.player.password_hash, undefined);

    const me = await request(server.baseUrl, "/api/auth/me", {
      cookies: created.cookies,
    });
    assert.equal(me.status, 200);
    assert.equal(me.payload.player.username, "Kavishan");
    assert.equal(me.payload.player.email, undefined);

    csrf = await getCsrf(server.baseUrl);
    const duplicate = await request(server.baseUrl, "/api/auth/register", {
      method: "POST",
      cookies: csrf.cookies,
      csrfToken: csrf.token,
      body: explorer,
    });
    assert.equal(duplicate.status, 409);

    await request(server.baseUrl, "/api/auth/logout", {
      method: "POST",
      cookies: created.cookies,
      csrfToken: created.payload.csrfToken,
    });

    csrf = await getCsrf(server.baseUrl);
    const badPassword = await request(server.baseUrl, "/api/auth/login", {
      method: "POST",
      cookies: csrf.cookies,
      csrfToken: csrf.token,
      body: { username: "Kavishan", password: "wrongpass" },
    });
    assert.equal(badPassword.status, 401);

    csrf = await getCsrf(server.baseUrl);
    const login = await request(server.baseUrl, "/api/auth/login", {
      method: "POST",
      cookies: csrf.cookies,
      csrfToken: csrf.token,
      body: { username: "Kavishan", password: "abyss123" },
    });
    assert.equal(login.status, 200);
    assert.equal(login.payload.player.username, "Kavishan");

    csrf = await getCsrf(server.baseUrl);
    const invalid = await request(server.baseUrl, "/api/auth/register", {
      method: "POST",
      cookies: csrf.cookies,
      csrfToken: csrf.token,
      body: {
        username: "x",
        email: "not-an-email",
        password: "short",
        confirmPassword: "nope",
      },
    });
    assert.equal(invalid.status, 400);
  } finally {
    await server.close();
  }
});
