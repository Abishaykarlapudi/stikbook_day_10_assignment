// ============================================================================
// src/utils/validate.js
// ─────────────────────────────────────────────────────────────────────────────
// INPUT VALIDATION UTILITY
//
// This module exports a single function — validateFields() — that is used
// by the post controller before any write operation (POST or PUT).
//
// WHY a separate utils file?
//   Keeping validation logic isolated makes it easy to:
//     • Unit-test independently without spinning up Express
//     • Reuse the same rules across multiple controllers
//     • Change validation rules in one place without touching controllers
//
// DESIGN: Collect ALL errors before returning
//   Instead of throwing on the first invalid field, we collect every
//   problem into an array.  This way the client sees all issues in a
//   single request/response round-trip instead of discovering them one by one.
// ============================================================================

/**
 * validateFields({ title, content, author }, requireAll)
 *
 * Validates the fields of a blog post.
 *
 * @param {object}  fields              - The fields to check
 * @param {string}  fields.title        - Post title
 * @param {string}  fields.content      - Post body text
 * @param {string}  fields.author       - Author display name
 * @param {boolean} [requireAll=true]   - true  → all 3 fields are mandatory (POST / create)
 *                                        false → only validate fields that were provided (PUT / update)
 *
 * @returns {string[]} Array of human-readable error messages.
 *                     An empty array means validation passed — no errors.
 *
 * EXAMPLES:
 *   validateFields({ title: "Hi", content: "ok", author: "" }, true)
 *   // → ["Title is required and must be at least 5 characters long.",
 *   //     "Content is required and must be at least 20 characters long.",
 *   //     "Author is required and must be a non-empty string."]
 *
 *   validateFields({ title: "Updated Title" }, false)
 *   // → []  (valid — only title supplied, only title checked)
 */
const validateFields = ({ title, content, author }, requireAll = true) => {
  const errors = []; // accumulator — we add to this as we find problems

  // ── title validation ──────────────────────────────────────────────────────
  // Check when:  (a) all fields are required (POST), OR
  //              (b) the client explicitly sent a title field (PUT partial update)
  if (requireAll || title !== undefined) {
    if (
      !title ||                       // falsy (null, undefined, empty string)
      typeof title !== "string" ||    // not a string at all
      title.trim().length < 5         // less than 5 meaningful characters
    ) {
      errors.push("Title is required and must be at least 5 characters long.");
    }
  }

  // ── content validation ────────────────────────────────────────────────────
  if (requireAll || content !== undefined) {
    if (
      !content ||
      typeof content !== "string" ||
      content.trim().length < 20      // less than 20 meaningful characters
    ) {
      errors.push("Content is required and must be at least 20 characters long.");
    }
  }

  // ── author validation ─────────────────────────────────────────────────────
  if (requireAll || author !== undefined) {
    if (
      !author ||
      typeof author !== "string" ||
      author.trim().length === 0      // empty after stripping spaces
    ) {
      errors.push("Author is required and must be a non-empty string.");
    }
  }

  return errors; // empty array = all provided fields are valid
};

module.exports = { validateFields };
