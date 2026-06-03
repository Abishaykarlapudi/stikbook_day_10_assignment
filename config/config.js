// ============================================================================
// src/config/config.js
// ─────────────────────────────────────────────────────────────────────────────
// Centralised application configuration.
// All environment-aware settings live here so every other file can
// import them from one place instead of scattering process.env calls.
// ============================================================================

const config = {
  // PORT — the TCP port the HTTP server will listen on.
  // We first check for the PORT environment variable (set in production/Docker),
  // and fall back to 3000 for local development.
  port: process.env.PORT || 3000,

  // NODE_ENV — lets us distinguish development from production.
  // Used in startup messages and can gate debug-only behaviour.
  env: process.env.NODE_ENV || "development",

  // API prefix — every route will be mounted under this path.
  // Centralising it here makes a future change (e.g. /v2) a one-line edit.
  apiPrefix: "/api",
};

module.exports = config;
