import { get } from "./query.js";

export function checkDatabaseHealth() {
  try {
    const row = get("SELECT 1 AS ok");
    return {
      status: "ok",
      reachable: row?.ok === 1,
    };
  } catch (_error) {
    return {
      status: "error",
      reachable: false,
    };
  }
}
