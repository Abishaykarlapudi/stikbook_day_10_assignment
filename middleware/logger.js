// ============================================================================
// src/middleware/logger.js
// ─────────────────────────────────────────────────────────────────────────────
// REQUEST LOGGER MIDDLEWARE
//
// What is middleware?
//   In Express, a middleware is any function with the signature:
//     (req, res, next) => { ... }
//   It can read/modify req & res, end the cycle (send a response),
//   or call next() to hand control to the next middleware or route handler.
//
// How this logger works:
//   1. Record Date.now() BEFORE the route handler runs  → start time
//   2. Attach a listener to the 'finish' event on res
//      The 'finish' event fires AFTER Express has fully sent the response.
//      At that point res.statusCode is finalised, so we can log it correctly.
//   3. Call next() so the request continues down the middleware stack.
//
// WHY use res.on('finish') instead of logging immediately?
//   If we logged at entry time, res.statusCode would always be 200
//   (the default) regardless of what the handler actually returns.
//   The 'finish' hook lets us log the REAL final status code.
//
// LOG FORMAT:
//   [2026-06-03T06:09:20.301Z] GET /api/posts?page=1&limit=5 — 200 (4ms)
//   │ ISO timestamp              │ Method  │ Full URL with query  │ Status │ Duration
// ============================================================================

/**
 * logger(req, res, next)
 *
 * Express middleware that logs every completed request to the console.
 *
 * @param {import('express').Request}  req  - Incoming HTTP request
 * @param {import('express').Response} res  - Outgoing HTTP response
 * @param {import('express').NextFunction} next - Passes control to next middleware
 */
const logger = (req, res, next) => {
  // Record the timestamp before anything else runs
  const start = Date.now(); // milliseconds since Unix epoch

  // res.on('finish') is a Node.js EventEmitter pattern.
  // Express emits the 'finish' event once the response headers and body
  // have been handed off to the OS (i.e. fully sent to the client).
  res.on("finish", () => {
    const duration = Date.now() - start; // how long the whole cycle took

    // Print a structured, human-readable log line to stdout
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} — ${res.statusCode} (${duration}ms)`
    );
  });

  // IMPORTANT: Always call next() in a middleware that does not send a response.
  // Without this call the request would hang indefinitely — no response sent.
  next();
};

module.exports = logger;
