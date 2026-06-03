// ============================================================================
// src/controllers/postController.js
// ─────────────────────────────────────────────────────────────────────────────
// POST CONTROLLER
//
// A controller holds the business logic for a specific resource.
// Each exported function is an Express route handler — it receives
// (req, res, next) and is responsible for:
//   1. Parsing & validating input from req.query / req.params / req.body
//   2. Calling the appropriate data-layer helper
//   3. Sending the correct HTTP status code and JSON response
//   4. Forwarding unexpected errors to the global error handler via next(err)
//
// This file imports from:
//   • ../data/posts    — data-layer helpers (findAll, findById, etc.)
//   • ../utils/validate — input validation helper
//
// HANDLERS EXPORTED:
//   getAllPosts       — GET  /api/posts?page=1&limit=5
//   getPost          — GET  /api/posts/:id
//   createPost       — POST /api/posts
//   updatePost       — PUT  /api/posts/:id
//   deletePost       — DELETE /api/posts/:id
// ============================================================================

// Data-layer helpers — each one wraps a specific array operation
const {
  findById,
  insertPost,
  modifyPost,
  removePost,
  paginate,
} = require("../data/posts");

// Validation helper — checks title, content, author against business rules
const { validateFields } = require("../utils/validate");


// ── Shared Helper ─────────────────────────────────────────────────────────────

/**
 * createError(message, statusCode)
 * Builds a standard JavaScript Error and attaches an HTTP status code to it.
 * When passed to next(), the global errorHandler picks up the statusCode.
 *
 * @param   {string} message    - Human-readable description of the problem
 * @param   {number} statusCode - HTTP status code (400, 404, 500, etc.)
 * @returns {Error}
 */
const createError = (message, statusCode) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};


// ============================================================================
// HANDLER: getAllPosts
// Route  : GET /api/posts
// ─────────────────────────────────────────────────────────────────────────────
// Returns a paginated list of blog posts.
//
// Query Parameters (all optional):
//   ?page=1   — which page to return  (1-based, defaults to 1)
//   ?limit=5  — posts per page        (defaults to 5, capped at 100)
//
// Response 200:
//   {
//     "success": true,
//     "data": [ ...posts ],
//     "pagination": {
//       "totalPosts": 7, "totalPages": 2, "currentPage": 1, "limit": 5
//     }
//   }
//
// Edge cases handled:
//   • page < 1 or NaN  → treated as page 1
//   • limit < 1 or NaN → defaults to 5
//   • limit > 100       → capped at 100 (prevents huge responses)
//   • No posts in store → 200 with empty array and zeroed pagination
// ============================================================================
const getAllPosts = (req, res, next) => {
  try {
    // Parse query strings — they arrive as strings, we need integers
    let page  = parseInt(req.query.page,  10); // radix 10 = decimal
    let limit = parseInt(req.query.limit, 10);

    // Apply defaults and safety constraints
    if (isNaN(limit) || limit < 1) limit = 5;   // default: 5 per page
    if (limit > 100)               limit = 100;  // hard cap
    if (isNaN(page)  || page < 1)  page  = 1;   // default: first page

    // Delegate slicing and metadata calculation to the data layer
    const result = paginate(page, limit);

    // Special case: the store is completely empty
    if (result.totalPosts === 0) {
      return res.status(200).json({
        success: true,
        message: "No posts found.",
        data: [],
        pagination: {
          totalPosts:  0,
          totalPages:  0,
          currentPage: 1,
          limit,
        },
      });
    }

    // Normal successful response with paginated data and metadata
    res.status(200).json({
      success: true,
      data: result.data,
      pagination: {
        totalPosts:  result.totalPosts,
        totalPages:  result.totalPages,
        currentPage: result.currentPage,
        limit:       result.limit,
      },
    });
  } catch (err) {
    // Forward any unexpected error to the global error handler
    next(err);
  }
};


// ============================================================================
// HANDLER: getPost
// Route  : GET /api/posts/:id
// ─────────────────────────────────────────────────────────────────────────────
// Returns the full details of a single post identified by its numeric ID.
//
// URL Parameter:
//   :id — must be a positive integer (string in URL → parsed to number here)
//
// Response 200: { "success": true, "data": { ...post } }
// Response 400: invalid ID format (e.g. /api/posts/abc)
// Response 404: no post with that ID exists
// ============================================================================
const getPost = (req, res, next) => {
  try {
    // req.params.id is always a string — we convert it to a number
    const id = parseInt(req.params.id, 10);

    // Reject any non-positive or non-integer value
    if (isNaN(id) || id < 1) {
      return next(createError("Invalid post ID. ID must be a positive integer.", 400));
    }

    // Search the data store for a matching post
    const post = findById(id);

    // 404 if the post doesn't exist
    if (!post) {
      return next(createError(`Post with ID ${id} not found.`, 404));
    }

    // Success — return the full post object
    res.status(200).json({ success: true, data: post });
  } catch (err) {
    next(err);
  }
};


// ============================================================================
// HANDLER: createPost
// Route  : POST /api/posts
// ─────────────────────────────────────────────────────────────────────────────
// Creates a new blog post.  All three body fields are required.
//
// Request Body (application/json):
//   {
//     "title"  : "string — min 5 chars",
//     "content": "string — min 20 chars",
//     "author" : "string — non-empty"
//   }
//
// Response 201: post created  → { "success": true, "message": "...", "data": {...} }
// Response 400: validation errors → { "success": false, "errors": [...] }
// ============================================================================
const createPost = (req, res, next) => {
  try {
    // Destructure the three expected fields from the parsed JSON body
    const { title, content, author } = req.body;

    // Run validation with requireAll = true — every field is mandatory on creation
    const errors = validateFields({ title, content, author }, true);

    // Return ALL validation errors at once rather than failing on just the first
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // All valid — create and persist the new post
    const newPost = insertPost(title, content, author);

    // 201 Created — the standard HTTP status for a newly created resource
    res.status(201).json({
      success: true,
      message: "Post created successfully.",
      data: newPost,
    });
  } catch (err) {
    next(err);
  }
};


// ============================================================================
// HANDLER: updatePost
// Route  : PUT /api/posts/:id
// ─────────────────────────────────────────────────────────────────────────────
// Updates an existing post.  Supports PARTIAL updates:
//   • Only the fields included in the body are changed
//   • Fields not included are preserved exactly as they were
//   • updatedAt is ALWAYS refreshed (handled in the data layer)
//
// At least ONE field must be provided — an empty body is rejected.
//
// Response 200: updated post
// Response 400: invalid ID / no fields / validation errors
// Response 404: post not found
// ============================================================================
const updatePost = (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id) || id < 1) {
      return next(createError("Invalid post ID. ID must be a positive integer.", 400));
    }

    const { title, content, author } = req.body;

    // Guard: at least one field must be present in the request body
    if (title === undefined && content === undefined && author === undefined) {
      return res.status(400).json({
        success: false,
        errors: [
          "At least one field (title, content, or author) must be provided for update.",
        ],
      });
    }

    // Validate only the fields that WERE provided (requireAll = false)
    const errors = validateFields({ title, content, author }, false);
    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Build the update object — only include fields that were sent
    const fields = {};
    if (title   !== undefined) fields.title   = title.trim();
    if (content !== undefined) fields.content = content.trim();
    if (author  !== undefined) fields.author  = author.trim();

    // modifyPost returns null when the post ID does not exist
    const updated = modifyPost(id, fields);

    if (!updated) {
      return next(createError(`Post with ID ${id} not found.`, 404));
    }

    res.status(200).json({
      success: true,
      message: "Post updated successfully.",
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};


// ============================================================================
// HANDLER: deletePost
// Route  : DELETE /api/posts/:id
// ─────────────────────────────────────────────────────────────────────────────
// Permanently removes a post from the store.
// NOTE: This is a hard delete — there is no undo / recycle bin.
//
// Response 200: post deleted  → { "success": true, "message": "..." }
// Response 400: invalid ID format
// Response 404: post not found
// ============================================================================
const deletePost = (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id) || id < 1) {
      return next(createError("Invalid post ID. ID must be a positive integer.", 400));
    }

    // removePost returns false if no post with that ID was found
    const deleted = removePost(id);

    if (!deleted) {
      return next(createError(`Post with ID ${id} not found.`, 404));
    }

    res.status(200).json({
      success: true,
      message: `Post with ID ${id} has been deleted successfully.`,
    });
  } catch (err) {
    next(err);
  }
};


// ── Exports ────────────────────────────────────────────────────────────────
// Export each handler so postRoutes.js can attach them to specific HTTP methods
module.exports = {
  getAllPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
};
