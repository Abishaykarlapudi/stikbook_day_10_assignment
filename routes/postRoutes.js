// ============================================================================
// src/routes/postRoutes.js
// ─────────────────────────────────────────────────────────────────────────────
// POST ROUTES
//
// Express Router is a mini-application capable of routing HTTP requests.
// Using a Router lets us:
//   • Group all /posts endpoints in one place
//   • Mount them under a shared prefix in app.js  (e.g. "/api/posts")
//   • Keep app.js clean — it just mounts routers, it doesn't define every route
//
// This file maps HTTP method + path combinations to their controller functions.
// The actual logic lives in postController.js, not here.
//
// ROUTE TABLE:
//   GET    /          → getAllPosts     (list all posts with pagination)
//   GET    /:id       → getPost        (single post by ID)
//   POST   /          → createPost     (create a new post)
//   PUT    /:id       → updatePost     (update an existing post)
//   DELETE /:id       → deletePost     (delete a post)
//
// NOTE: These paths are RELATIVE to the mount point set in app.js.
//   app.use("/api/posts", postRoutes)
//   So  GET /  here becomes  GET /api/posts  in the full URL.
// ============================================================================

const express = require("express");

// express.Router() creates an isolated route handler — like a mini Express app
const router = express.Router();

// Import all five controller functions from the controller module
const {
  getAllPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
} = require("../controllers/postController");


// ── Route Definitions ─────────────────────────────────────────────────────────

// GET /api/posts?page=1&limit=5  — retrieve paginated list of posts
router.get("/", getAllPosts);

// GET /api/posts/:id             — retrieve one post by its numeric ID
router.get("/:id", getPost);

// POST /api/posts                — create a new blog post
router.post("/", createPost);

// PUT /api/posts/:id             — update an existing post (partial update supported)
router.put("/:id", updatePost);

// DELETE /api/posts/:id          — permanently delete a post
router.delete("/:id", deletePost);


// Export the configured router so app.js can mount it
module.exports = router;
