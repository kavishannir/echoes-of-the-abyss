import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createApp } from "../src/server/app.js";
import { closeDatabase, initializeDatabase } from "../src/server/database/index.js";

const originalFetch = globalThis.fetch;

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
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "echoes-game-"));
  initializeDatabase(path.join(directory, "game.sqlite"));
  const app = createApp();
  const server = await new Promise((resolve) => {
    const started = app.listen(0, "127.0.0.1", () => resolve(started));
  });
  const { port } = server.address();

  return {
    baseUrl: `http://127.0.0.1:${port}`,
    async close() {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      closeDatabase();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

async function request(baseUrl, requestPath, { method = "GET", body, cookies, csrfToken } = {}) {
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

  const response = await originalFetch(`${baseUrl}${requestPath}`, {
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

async function registerPlayer(baseUrl) {
  const csrf = await request(baseUrl, "/api/auth/csrf");
  const created = await request(baseUrl, "/api/auth/register", {
    method: "POST",
    cookies: csrf.cookies,
    csrfToken: csrf.payload.csrfToken,
    body: {
      username: "Kavishan",
      email: "kavishan@gmail.com",
      password: "abyss123",
      confirmPassword: "abyss123",
    },
  });

  return {
    cookies: created.cookies,
    csrfToken: created.payload.csrfToken,
  };
}

test.afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("mission 1 fragment is awarded once after a Fish scan during a dive", async () => {
  globalThis.fetch = async (url, options) => {
    if (String(url).includes("uob/fish")) {
      return new Response(
        JSON.stringify({
          question: "https://www.sanfoh.com/uob/fish/data/test.png",
          fish: 6,
          chest: 5,
        }),
        { headers: { "Content-Type": "application/json" } },
      );
    }
    return originalFetch(url, options);
  };

  const server = await startTestServer();

  try {
    const session = await registerPlayer(server.baseUrl);
    const started = await request(server.baseUrl, "/api/game/missions/1/start", {
      method: "POST",
      cookies: session.cookies,
      csrfToken: session.csrfToken,
      body: {},
    });
    assert.equal(started.status, 200);
    assert.equal(started.payload.alreadyComplete, false);

    const blocked = await request(server.baseUrl, "/api/game/missions/1/unlock-entrance", {
      method: "POST",
      cookies: started.cookies,
      csrfToken: session.csrfToken,
      body: {},
    });
    assert.equal(blocked.status, 409);

    const fish = await request(server.baseUrl, "/api/fish/challenge", {
      cookies: started.cookies,
    });
    const solved = await request(server.baseUrl, "/api/fish/submit", {
      method: "POST",
      cookies: fish.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 6 },
    });
    assert.equal(solved.payload.correct, true);

    const unlocked = await request(server.baseUrl, "/api/game/missions/1/unlock-entrance", {
      method: "POST",
      cookies: solved.cookies,
      csrfToken: session.csrfToken,
      body: {},
    });
    assert.equal(unlocked.status, 200);
    assert.equal(unlocked.payload.player.energyFragments, 1);
    assert.equal(unlocked.payload.player.totalScore, 300);
    assert.equal(unlocked.payload.player.currentMission, 2);

    const replay = await request(server.baseUrl, "/api/game/missions/1/start", {
      method: "POST",
      cookies: unlocked.cookies,
      csrfToken: session.csrfToken,
      body: {},
    });
    const fishAgain = await request(server.baseUrl, "/api/fish/challenge", {
      cookies: replay.cookies,
    });
    const solvedAgain = await request(server.baseUrl, "/api/fish/submit", {
      method: "POST",
      cookies: fishAgain.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 6 },
    });
    const second = await request(server.baseUrl, "/api/game/missions/1/unlock-entrance", {
      method: "POST",
      cookies: solvedAgain.cookies,
      csrfToken: session.csrfToken,
      body: {},
    });
    assert.equal(second.payload.alreadyComplete, true);
    assert.equal(second.payload.player.energyFragments, 1);
  } finally {
    await server.close();
  }
});
