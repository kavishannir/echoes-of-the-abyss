import { getDatabase } from "./connection.js";
import { wrapDatabaseError } from "./errors.js";

export function run(sql, params = []) {
  try {
    return getDatabase().prepare(sql).run(params);
  } catch (error) {
    throw wrapDatabaseError(error);
  }
}

export function get(sql, params = []) {
  try {
    return getDatabase().prepare(sql).get(params);
  } catch (error) {
    throw wrapDatabaseError(error);
  }
}

export function all(sql, params = []) {
  try {
    return getDatabase().prepare(sql).all(params);
  } catch (error) {
    throw wrapDatabaseError(error);
  }
}

export function transaction(work) {
  try {
    return getDatabase().transaction(work)();
  } catch (error) {
    throw wrapDatabaseError(error);
  }
}
