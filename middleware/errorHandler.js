// ============================================================================
// src/middleware/errorHandler.js
// ─────────────────────────────────────────────────────────────────────────────
// GLOBAL ERROR HANDLER MIDDLEWARE
//
// How Express identifies an error-handling middleware:
//   Express looks at the number of arguments a middleware function declares.
//   A function with FOUR parameters — (err, req, res, next) — is treated
//   as an error handler.  It is ONLY invoked when:
//     • A route/middleware calls next(err)  (passes an Error object)
//     • Express itself catches a thrown error in a route (Express 5+)
//
// Placement rule:
//   This middleware MUST be registered LAST — after all routes and all
//   other app.use() calls.  Express processes middleware in registration
//   order, so an error handler placed too early will never be reached.
//
// What it does:
//   1. Reads err.statusCode (set by the throwing code) or defaults to 500
//   2. Logs the error server-side with context (method + URL + message)
//   3. Returns a consistent JSON error envelope to the client:
//        { "success": false, "error": "<message>" }
//
// WHY a shared error handler?
//   Without it, every route would need its own try/catch with its own
//   res.status().json() call.  Centralising the error response keeps
//   all routes DRY and guarantees the same response shape on every error.
// ============================================================================

/**
 * errorHandler(err, req, res, next)
 *
 * Global Express error-handling middleware.
 * Catches any error forwarded via next(err) and sends a clean JSON response.
 *
 * @param {Error & { statusCode?: number }} err - The error object
 * @param {import('express').Request}  req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next  - Required by Express (4-arg signature)
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Use the custom HTTP status attached to the error, or fall back to 500
  const statusCode = err.statusCode || 500;

  // Use the error message, or a generic fallback
  const message = err.message || "Internal Server Error";

  // Log the error server-side for debugging (not sent to the client)
  console.error(
    `[ERROR] ${req.method} ${req.originalUrl} — ${statusCode} — ${message}`
  );

  // Send a consistent JSON error response to the client
  res.status(statusCode).json({
    success: false,
    error: message,
  });
};

module.exports = errorHandler;
