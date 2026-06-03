// ============================================================================
// src/app.js
// ─────────────────────────────────────────────────────────────────────────────
// EXPRESS APPLICATION SETUP
//
// This file creates and configures the Express app.
// It is intentionally kept separate from index.js (the entry point) because:
//   • app.js owns the app configuration logic
//   • index.js owns the server startup + port binding
//   • This separation makes testing easier — tests can import 'app'
//     directly without starting the server
//
// ORDER MATTERS in Express:
//   Middleware and routes are executed in the ORDER they are registered.
//   The setup here follows this pipeline:
//     1. express.json()   — parse JSON bodies first so req.body is ready
//     2. logger           — log every incoming request
//     3. Root route       — health-check / API overview
//     4. /api/posts       — all blog post routes
//     5. 404 handler      — catches any unmatched route
//     6. Error handler    — catches any error forwarded with next(err)
//                           (MUST be last — Express checks arg count = 4)
// ============================================================================

const express    = require("express");
const config     = require("./config/config");       // port, env, apiPrefix
const logger     = require("./middleware/logger");    // request logger
const errorHandler = require("./middleware/errorHandler"); // global error handler
const postRoutes = require("./routes/postRoutes");   // /api/posts router

// Create the Express application instance
const app = express();


// ── Global Middleware ─────────────────────────────────────────────────────────

// express.json() parses requests with Content-Type: application/json.
// It populates req.body with the parsed JavaScript object.
// Without this, req.body would be undefined for POST and PUT requests.
app.use(express.json());

// Our custom logger — logs every request after the response is sent
app.use(logger);


// ── Root Route ────────────────────────────────────────────────────────────────
// Simple health-check endpoint.
// Returns 200 with a welcome message and a list of available endpoints.
// Useful to confirm the server is running and discover its capabilities.
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Blog API is running 🚀",
    version: "1.0.0",
    documentation: "See /api/posts for blog post endpoints",
    endpoints: {
      getAllPosts:  `GET    ${config.apiPrefix}/posts?page=1&limit=5`,
      getOnePost:  `GET    ${config.apiPrefix}/posts/:id`,
      createPost:  `POST   ${config.apiPrefix}/posts`,
      updatePost:  `PUT    ${config.apiPrefix}/posts/:id`,
      deletePost:  `DELETE ${config.apiPrefix}/posts/:id`,
    },
  });
});


// ── API Routes ────────────────────────────────────────────────────────────────
// Mount the post router at /api/posts.
// All routes defined inside postRoutes.js will be prefixed with this path.
// e.g.  router.get("/")    becomes  GET  /api/posts
//       router.get("/:id") becomes  GET  /api/posts/:id
app.use(`${config.apiPrefix}/posts`, postRoutes);


// ── 404 Handler ───────────────────────────────────────────────────────────────
// This middleware runs when NO route above matched the incoming request.
// MUST be placed after all routes so it only catches unmatched ones.
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} does not exist.`,
  });
});


// ── Global Error Handler ──────────────────────────────────────────────────────
// MUST be the LAST app.use() call.
// Express identifies it by the 4-argument signature (err, req, res, next).
// Any call to next(err) in any route handler ends up here.
app.use(errorHandler);


// Export the configured app — index.js will call app.listen()
module.exports = app;
