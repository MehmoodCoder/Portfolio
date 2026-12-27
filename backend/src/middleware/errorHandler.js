/**
 * Centralized error & 404 handlers.
 * Consistent JSON envelope: { success, data, meta, error }
 */

export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function notFoundHandler(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
}

export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Internal Server Error";
  let details = err.details || null;

  // Mongoose validation errors
  if (err.name === "ValidationError") {
    statusCode = 400;
    const fieldErrors = Object.values(err.errors || {}).map((e) => e.message);
    message = fieldErrors[0] || "Validation failed";
    details = fieldErrors;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyPattern || {});
    message = fields.length
      ? `Duplicate value for ${fields.join(", ")}`
      : "Resource already exists";
  } else if (err.name === "MulterError") {
    statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File size exceeds limit" : err.message;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON payload";
  }

  if (statusCode >= 500) {
    console.error("[error]", err.stack || err.message);
    if (process.env.NODE_ENV === "production") {
      message = "Internal Server Error";
      details = null;
    }
  }

  const errorPayload = { message, statusCode };
  if (details) errorPayload.details = details;

  res.status(statusCode).json({
    success: false,
    data: null,
    meta: null,
    error: errorPayload,
  });
}

export default errorHandler;
