export class HttpError extends Error {
  constructor(message, statusCode = 400, code = "HTTP_ERROR") {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.code = code;
  }
}
