/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * replaceOne() in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * replaceOne(filter, replacement, options) finds the first matching document
 * and replaces its ENTIRE content (except `_id`) with a brand-new document.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Sometimes you want to completely overwrite a document's structure—such as a PUT
 * REST endpoint where the client sends the full new representation, or resetting
 * a user's settings object—so old obsolete fields are removed automatically.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * `updateOne` with `$set` leaves old fields behind unless you explicitly `$unset` them.
 * `replaceOne` guarantees the document contains ONLY the fields in `replacement` (plus `_id`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * `updateOne` edits a few boxes on an existing form; `replaceOne` shreds the old
 * form and staples a completely fresh sheet under the same ID number.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.configs.replaceOne(
 *   { _id: "app_settings" },
 *   { theme: "dark", notifications: false }
 * );
 *
 * // Node.js driver:
 * const result = await db.collection("configs").replaceOne(
 *   { _id: "app_settings" },
 *   { theme: "dark", notifications: false }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const settingsCollection = [
  { _id: "cfg1", userId: "u1", theme: "light", sidebarOpen: true, betaFlag: true },
];

function replaceOne(collection, filter, replacement) {
  const hasOperators = Object.keys(replacement).some((k) => k.startsWith("$"));
  if (hasOperators) {
    throw new Error("Replacement document must not contain update operators like $set");
  }

  const index = collection.findIndex((doc) =>
    Object.entries(filter).every(([k, v]) => doc[k] === v)
  );
  if (index === -1) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };

  const existingId = collection[index]._id;
  // _id is immutable and preserved unless identical
  collection[index] = { _id: existingId, ...replacement };
  return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
}

console.log("Before replaceOne:", settingsCollection[0]);

// Example 1: Full replacement removes old fields like sidebarOpen and betaFlag
const res = replaceOne(
  settingsCollection,
  { _id: "cfg1" },
  { userId: "u1", theme: "dark", language: "en" }
);
console.log("Example 1 result:", res);
console.log("After replaceOne:", settingsCollection[0]);

// Example 2: Putting $set inside replaceOne throws an error
try {
  replaceOne(settingsCollection, { _id: "cfg1" }, { $set: { theme: "light" } });
} catch (err) {
  console.log("Example 2 caught error:", err.message);
}

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `cfg1` starts with `theme`, `sidebarOpen`, and `betaFlag`.
 * 2. `replaceOne` validates that no `$` update operators exist in `replacement`.
 * 3. It preserves `_id: "cfg1"` and swaps the body for `{ userId: "u1", theme: "dark", language: "en" }`.
 * 4. `sidebarOpen` and `betaFlag` are completely gone afterward.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Before replaceOne: { _id: 'cfg1', userId: 'u1', theme: 'light', sidebarOpen: true, betaFlag: true }
 * Example 1 result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
 * After replaceOne: { _id: 'cfg1', userId: 'u1', theme: 'dark', language: 'en' }
 * Example 2 caught error: Replacement document must not contain update operators like $set
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Implementing REST `PUT /items/:id` (full resource replacement).
 * - Replacing cached configuration snapshots or document templates.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Putting `$set` inside `replaceOne` (operators are forbidden in replacement docs).
 * - Forgetting that omitted fields are DELETED! (e.g., forgetting `userId` in the example above
 *   would wipe out the link to the user).
 * - Trying to change `_id` to a different value (MongoDB throws an immutable `_id` error).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: `updateOne` vs `replaceOne`?
 *   A: `updateOne` modifies specific fields using operators (`$set`, `$inc`) and keeps other fields;
 *      `replaceOne` swaps the entire document (except `_id`) and forbids `$` operators.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Use `updateOne` for `PATCH` (partial update).
 * - Use `replaceOne` for `PUT` (full document replacement).
 * - `_id` cannot change and stays intact.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. When would `replaceOne` cause accidental data loss if used carelessly?
 * 2. Write a `mongosh` `replaceOne` call to reset `{ _id: 1, a: 10, b: 20 }` to `{ _id: 1, a: 99 }`.
 */
