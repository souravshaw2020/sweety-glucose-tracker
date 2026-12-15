class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);

    this.statusCode = statusCode;
    this.name = "ApiError";
    this.success = false;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
