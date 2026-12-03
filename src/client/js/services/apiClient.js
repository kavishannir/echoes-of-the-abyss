let csrfToken = "";

export async function apiRequest(path, { method = "GET", body } = {}) {
  if (!csrfToken) {
    await refreshCsrf();
  }

  const response = await send(path, method, body);

  if (response.status === 403 && method !== "GET") {
    await refreshCsrf();
    return send(path, method, body);
  }

  return response;
}

export async function readJson(response) {
  try {
    return await response.json();
  } catch (_error) {
    return null;
  }
}

async function refreshCsrf() {
  const response = await fetch("/api/auth/csrf", { credentials: "include" });
  const payload = await readJson(response);
  csrfToken = payload?.csrfToken || "";
}

async function send(path, method, body) {
  const headers = {};

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  if (method !== "GET") {
    headers["X-CSRF-Token"] = csrfToken;
  }

  const response = await fetch(path, {
    method,
    credentials: "include",
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await readJson(response);

  if (payload?.csrfToken) {
    csrfToken = payload.csrfToken;
  }

  return { ok: response.ok, status: response.status, payload };
}
