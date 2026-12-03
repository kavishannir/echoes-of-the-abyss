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
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "echoes-api-"));
  initializeDatabase(path.join(directory, "api.sqlite"));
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

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function mockExternalApis({ heartFails = 0, fishFails = 0 } = {}) {
  let heartAttempts = 0;
  let fishAttempts = 0;

  globalThis.fetch = async (url, options) => {
    const href = String(url);

    if (href.includes("uob/heart")) {
      heartAttempts += 1;
      if (heartAttempts <= heartFails) {
        throw Object.assign(new Error("network down"), { name: "AbortError" });
      }
      return jsonResponse({
        question: "https://www.sanfoh.com/uob/heart/data/test.png",
        solution: 6,
        carrots: 5,
      });
    }

    if (href.includes("uob/fish")) {
      fishAttempts += 1;
      if (fishAttempts <= fishFails) {
        return jsonResponse({ error: "busy" }, 503);
      }
      return jsonResponse({
        question: "https://www.sanfoh.com/uob/fish/data/test.png",
        fish: 9,
        chest: 4,
      });
    }

    return originalFetch(url, options);
  };

  return {
    getHeartAttempts: () => heartAttempts,
    getFishAttempts: () => fishAttempts,
  };
}

test.afterEach(() => {
  globalThis.fetch = originalFetch;
});

test("heart and fish challenges hide answers and check them on the server", async () => {
  mockExternalApis();
  const server = await startTestServer();

  try {
    const guest = await request(server.baseUrl, "/api/heart/challenge");
    assert.equal(guest.status, 401);

    const session = await registerPlayer(server.baseUrl);
    const heart = await request(server.baseUrl, "/api/heart/challenge", {
      cookies: session.cookies,
    });

    assert.equal(heart.status, 200);
    assert.equal(heart.payload.source, "heart");
    assert.equal(heart.payload.imageUrl, "https://www.sanfoh.com/uob/heart/data/test.png");
    assert.equal(heart.payload.solution, undefined);
    assert.equal(heart.payload.expectedAnswer, undefined);
    assert.equal(heart.payload.carrots, undefined);

    const wrongHeart = await request(server.baseUrl, "/api/heart/submit", {
      method: "POST",
      cookies: heart.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 1 },
    });
    assert.equal(wrongHeart.status, 200);
    assert.equal(wrongHeart.payload.correct, false);
    assert.equal(wrongHeart.payload.expectedAnswer, undefined);

    const rightHeart = await request(server.baseUrl, "/api/heart/submit", {
      method: "POST",
      cookies: heart.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 6 },
    });
    assert.equal(rightHeart.status, 200);
    assert.equal(rightHeart.payload.correct, true);

    const fish = await request(server.baseUrl, "/api/fish/challenge", {
      cookies: rightHeart.cookies,
    });
    assert.equal(fish.status, 200);
    assert.equal(fish.payload.source, "fish");
    assert.equal(fish.payload.fish, undefined);
    assert.equal(fish.payload.chest, undefined);

    const usingHeartFieldWouldFail = await request(server.baseUrl, "/api/fish/submit", {
      method: "POST",
      cookies: fish.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 4 },
    });
    assert.equal(usingHeartFieldWouldFail.payload.correct, false);

    const rightFish = await request(server.baseUrl, "/api/fish/submit", {
      method: "POST",
      cookies: fish.cookies,
      csrfToken: session.csrfToken,
      body: { answer: 9 },
    });
    assert.equal(rightFish.payload.correct, true);
  } finally {
    await server.close();
  }
});

test("external API calls retry after a timeout then succeed", async () => {
  const tracker = mockExternalApis({ heartFails: 1 });
  const server = await startTestServer();

  try {
    const session = await registerPlayer(server.baseUrl);
    const heart = await request(server.baseUrl, "/api/heart/challenge", {
      cookies: session.cookies,
    });

    assert.equal(heart.status, 200);
    assert.equal(heart.payload.source, "heart");
    assert.ok(tracker.getHeartAttempts() >= 2);
  } finally {
    await server.close();
  }
});
