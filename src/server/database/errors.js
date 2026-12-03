export class DatabaseError extends Error {
  constructor(message, { code = "DATABASE_ERROR", statusCode = 500, cause } = {}) {
    super(message);
    this.name = "DatabaseError";
    this.code = code;
    this.statusCode = statusCode;
    this.cause = cause;
  }
}

export function wrapDatabaseError(error) {
  if (error instanceof DatabaseError) {
    return error;
  }

  if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
    return new DatabaseError("A record with this value already exists.", {
      code: "UNIQUE_CONSTRAINT",
      statusCode: 409,
      cause: error,
    });
  }

  if (error.code === "SQLITE_CONSTRAINT_FOREIGNKEY") {
    return new DatabaseError("Related record does not exist.", {
      code: "FOREIGN_KEY",
      statusCode: 400,
      cause: error,
    });
  }

  if (error.code === "SQLITE_CONSTRAINT_CHECK") {
    return new DatabaseError("The provided value is outside the allowed range.", {
      code: "CHECK_CONSTRAINT",
      statusCode: 400,
      cause: error,
    });
  }

  return new DatabaseError("A database error occurred.", { cause: error });
}
