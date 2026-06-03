// ============================================================================
// index.js  —  SERVER ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────
// This is the ONLY file Node.js runs directly:  node index.js
//
// Its sole responsibility is to:
//   1. Import the fully configured Express app from src/app.js
//   2. Import the port number from src/config/config.js
//   3. Call app.listen() to bind the server to that port
//   4. Print a startup banner so the developer knows the server is ready
//
// WHY keep this file so small?
//   Separating server startup (index.js) from app configuration (src/app.js)
//   is a best practice because:
//     • Tests can import 'app' without actually starting a server
//     • The startup banner and port-binding logic live in one clear place
//     • It is easy to swap the port or add clustering later without
//       touching any application logic
// ============================================================================

const app    = require("./src/app");        // the fully configured Express app
const config = require("./src/config/config"); // { port, env, apiPrefix }

// ── Start the HTTP Server ─────────────────────────────────────────────────────
// app.listen(port, callback) binds the process to the given TCP port.
// The callback fires once the server is ready to accept connections.
app.listen(config.port, () => {
  console.log("═══════════════════════════════════════════════════════");
  console.log("   Blog API  —  Server Started Successfully 🚀");
  console.log("═══════════════════════════════════════════════════════");
  console.log(`   URL         : http://localhost:${config.port}`);
  console.log(`   Environment : ${config.env}`);
  console.log(`   API Prefix  : ${config.apiPrefix}`);
  console.log("───────────────────────────────────────────────────────");
  console.log("   Endpoints:");
  console.log(`   GET    http://localhost:${config.port}${config.apiPrefix}/posts?page=1&limit=5`);
  console.log(`   GET    http://localhost:${config.port}${config.apiPrefix}/posts/:id`);
  console.log(`   POST   http://localhost:${config.port}${config.apiPrefix}/posts`);
  console.log(`   PUT    http://localhost:${config.port}${config.apiPrefix}/posts/:id`);
  console.log(`   DELETE http://localhost:${config.port}${config.apiPrefix}/posts/:id`);
  console.log("═══════════════════════════════════════════════════════");
  console.log("   Press Ctrl + C to stop the server.\n");
});
