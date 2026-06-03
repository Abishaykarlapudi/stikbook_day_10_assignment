// ============================================================================
// src/data/posts.js
// ─────────────────────────────────────────────────────────────────────────────
// IN-MEMORY DATA STORE
//
// This module owns the posts array and exposes helper functions for every
// CRUD operation.  It acts as the "database layer" of the application.
//
// WHY in-memory?
//   For this assignment we keep it simple — no database setup required.
//   In production you would swap these helpers for calls to MongoDB,
//   PostgreSQL, MySQL, etc.  The controllers would not need to change at all
//   because they only call these helper functions — not the array directly.
//
// EACH POST OBJECT HAS:
//   id        {number}  Auto-incremented unique identifier
//   title     {string}  Post heading  (min 5 chars, validated in utils/validate.js)
//   content   {string}  Post body     (min 20 chars, validated in utils/validate.js)
//   author    {string}  Author display name
//   createdAt {string}  ISO 8601 timestamp — set once on creation, never changed
//   updatedAt {string}  ISO 8601 timestamp — refreshed on every PUT request
// ============================================================================

// ── Seed Data ──────────────────────────────────────────────────────────────
// Seven sample posts so the API works out of the box without any setup.
// These are created with fixed timestamps to represent realistic past dates.
let posts = [
  {
    id: 1,
    title: "Getting Started with Node.js",
    content:
      "Node.js is a powerful JavaScript runtime built on Chrome's V8 engine. " +
      "It allows you to run JavaScript on the server side, enabling full-stack " +
      "development with a single programming language.",
    author: "Alice Johnson",
    createdAt: new Date("2026-05-01T09:00:00Z").toISOString(),
    updatedAt: new Date("2026-05-01T09:00:00Z").toISOString(),
  },
  {
    id: 2,
    title: "Understanding REST APIs",
    content:
      "REST (Representational State Transfer) is an architectural style for " +
      "designing networked applications. RESTful APIs use HTTP methods to " +
      "perform CRUD operations on resources identified by URLs.",
    author: "Bob Smith",
    createdAt: new Date("2026-05-05T10:30:00Z").toISOString(),
    updatedAt: new Date("2026-05-05T10:30:00Z").toISOString(),
  },
  {
    id: 3,
    title: "Express.js Middleware Explained",
    content:
      "Middleware functions are functions that have access to the request object, " +
      "response object, and the next middleware function. They can execute code, " +
      "modify req/res, end the cycle, or call the next middleware.",
    author: "Carol White",
    createdAt: new Date("2026-05-10T14:00:00Z").toISOString(),
    updatedAt: new Date("2026-05-10T14:00:00Z").toISOString(),
  },
  {
    id: 4,
    title: "Pagination Best Practices",
    content:
      "Pagination is crucial for APIs that return large datasets. It improves " +
      "performance and user experience by returning data in manageable chunks " +
      "rather than everything at once.",
    author: "David Brown",
    createdAt: new Date("2026-05-15T08:00:00Z").toISOString(),
    updatedAt: new Date("2026-05-15T08:00:00Z").toISOString(),
  },
  {
    id: 5,
    title: "Input Validation in APIs",
    content:
      "Validating input on the server side is essential to ensure data integrity " +
      "and security. Never trust client-side data alone — always validate and " +
      "sanitize inputs on the backend before processing them.",
    author: "Eva Green",
    createdAt: new Date("2026-05-20T11:00:00Z").toISOString(),
    updatedAt: new Date("2026-05-20T11:00:00Z").toISOString(),
  },
  {
    id: 6,
    title: "Error Handling Strategies",
    content:
      "Proper error handling makes your API reliable and developer-friendly. " +
      "Use meaningful HTTP status codes and clear error messages to guide API " +
      "consumers in understanding what went wrong and how to fix it.",
    author: "Frank Lee",
    createdAt: new Date("2026-05-25T09:30:00Z").toISOString(),
    updatedAt: new Date("2026-05-25T09:30:00Z").toISOString(),
  },
  {
    id: 7,
    title: "Introduction to Async/Await",
    content:
      "Async/Await is syntactic sugar on top of Promises, making asynchronous " +
      "code look and behave more like synchronous code. It greatly improves " +
      "readability and makes error handling with try/catch much simpler.",
    author: "Grace Kim",
    createdAt: new Date("2026-05-28T13:00:00Z").toISOString(),
    updatedAt: new Date("2026-05-28T13:00:00Z").toISOString(),
  },
];

// ── Auto-Increment Counter ──────────────────────────────────────────────────
// Starts at 8 (one more than the 7 seed posts).
// Each call to insertPost() uses the current value then increments it.
let nextId = posts.length + 1;


// ── CRUD Helper Functions ───────────────────────────────────────────────────

/**
 * findAll()
 * Returns the complete posts array (no filtering, no slicing).
 * Used by the paginate() function which does the slicing itself.
 *
 * @returns {Array<object>} All posts
 */
const findAll = () => posts;

/**
 * findById(id)
 * Searches for a post whose id property strictly equals the given number.
 * Array.prototype.find() returns the first match or undefined if none found.
 *
 * @param   {number}          id  — The post ID to look up
 * @returns {object|undefined}     The matching post, or undefined
 */
const findById = (id) => posts.find((post) => post.id === id);

/**
 * insertPost(title, content, author)
 * Constructs a new post object, pushes it into the array, and returns it.
 * Timestamps are created here so the controller does not need to know
 * anything about how time is managed.
 *
 * @param   {string} title
 * @param   {string} content
 * @param   {string} author
 * @returns {object} The newly created post (including its auto-assigned id)
 */
const insertPost = (title, content, author) => {
  const now = new Date().toISOString(); // current UTC time in ISO 8601

  const newPost = {
    id: nextId++,          // assign current id, THEN increment for next call
    title: title.trim(),   // trim() strips accidental leading/trailing spaces
    content: content.trim(),
    author: author.trim(),
    createdAt: now,        // set once — never overwritten
    updatedAt: now,        // will be refreshed on every PUT
  };

  posts.push(newPost); // append to the end of the array
  return newPost;
};

/**
 * modifyPost(id, fields)
 * Finds the post at the given id and merges the provided fields into it.
 * Uses the spread operator so only the supplied fields are overwritten —
 * all other fields remain exactly as they were.
 * Always updates updatedAt to the current time.
 *
 * @param   {number} id      — ID of the post to update
 * @param   {object} fields  — Partial object: { title?, content?, author? }
 * @returns {object|null}     The updated post, or null if ID not found
 */
const modifyPost = (id, fields) => {
  // findIndex returns -1 when no element matches the predicate
  const index = posts.findIndex((post) => post.id === id);

  if (index === -1) return null; // signal "not found" to the controller

  // Merge: keep all existing fields, overwrite only what's in 'fields'
  posts[index] = {
    ...posts[index],                    // spread existing post fields
    ...fields,                          // overwrite with new values
    updatedAt: new Date().toISOString(), // always refresh the timestamp
  };

  return posts[index]; // return the updated post
};

/**
 * removePost(id)
 * Removes a post from the array by its ID using splice().
 * splice(index, 1) removes exactly 1 element at the given position.
 *
 * @param   {number}  id  — ID of the post to delete
 * @returns {boolean}      true if found and removed, false if not found
 */
const removePost = (id) => {
  const index = posts.findIndex((post) => post.id === id);

  if (index === -1) return false; // not found

  posts.splice(index, 1); // remove 1 element in place
  return true;
};

/**
 * paginate(page, limit)
 * Calculates the correct slice of the posts array for the requested page
 * and bundles it with useful metadata for the API response.
 *
 * How it works:
 *   totalPages = Math.ceil(total / limit)  ← round UP so the last partial page is included
 *   safePage   = clamp page into [1, totalPages] ← prevents out-of-bounds slicing
 *   startIndex = (safePage - 1) * limit   ← convert 1-based page to 0-based array index
 *   data       = posts.slice(start, start + limit)
 *
 * @param   {number} page   — 1-based page number requested by the client
 * @param   {number} limit  — Number of items per page
 * @returns {object}         { data, totalPosts, totalPages, currentPage, limit }
 */
const paginate = (page, limit) => {
  const totalPosts = posts.length;
  const totalPages = Math.ceil(totalPosts / limit);

  // Clamp the page into a valid range so we never get an empty slice
  // when, e.g., the client asks for page 999 on a 7-post store.
  const safePage = Math.max(1, Math.min(page, totalPages || 1));

  const startIndex = (safePage - 1) * limit;
  const data = posts.slice(startIndex, startIndex + limit);

  return {
    data,
    totalPosts,
    totalPages: totalPages || 0, // return 0 (not NaN) when store is empty
    currentPage: safePage,
    limit,
  };
};


// ── Exports ────────────────────────────────────────────────────────────────
// Only the helper functions are exported — the raw 'posts' array and
// 'nextId' counter remain private to this module.
module.exports = {
  findAll,
  findById,
  insertPost,
  modifyPost,
  removePost,
  paginate,
};
