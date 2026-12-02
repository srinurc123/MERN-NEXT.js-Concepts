/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Creating, Listing, and Dropping Indexes (`createIndex`, `getIndexes`, `dropIndex`)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Commands to manage the lifecycle of indexes in MongoDB: creating indexes with options
 * (`unique`, `sparse`, `partialFilterExpression`), inspecting existing indexes, and dropping
 * unused ones.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * As queries evolve, old indexes become dead weight slowing down writes, while new
 * queries need indexes deployed safely—ideally on startup/migrations rather than inside
 * every HTTP request!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Keeps index storage lean, enforces uniqueness cleanly (`{ unique: true }`), and lets
 * optional fields stay unique without failing on missing fields (`sparse` or `partialFilterExpression`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Maintaining a library card catalog: adding new index cards when a new section opens
 * (`createIndex`), auditing the catalog (`getIndexes`), and tossing cards for removed books (`dropIndex`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.users.createIndex({ email: 1 }, { unique: true, name: "idx_unique_email" });
 * db.users.getIndexes();
 * db.users.dropIndex("idx_unique_email"); // or dropIndex({ email: 1 })
 *
 * // Partial unique index (only enforces uniqueness when phone exists and is a string):
 * db.users.createIndex(
 *   { phone: 1 },
 *   { unique: true, partialFilterExpression: { phone: { $type: "string" } } }
 * );
 *
 * // Node.js driver:
 * await db.collection("users").createIndex({ email: 1 }, { unique: true });
 * const indexes = await db.collection("users").indexes();
 * await db.collection("users").dropIndex("email_1");
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Lifecycle Simulation)
// ============================================================
const indexCatalog = [{ v: 2, key: { _id: 1 }, name: "_id_", unique: true }];

function createIndex(keySpec, options = {}) {
  const defaultName = Object.entries(keySpec)
    .map(([k, v]) => `${k}_${v}`)
    .join("_");
  const name = options.name || defaultName;
  if (indexCatalog.some((idx) => idx.name === name)) {
    return `${name} (already exists — idempotent!)`;
  }
  indexCatalog.push({ v: 2, key: keySpec, name, ...options });
  return name;
}

function dropIndex(name) {
  if (name === "_id_") throw new Error("Cannot drop the default _id_ index!");
  const idx = indexCatalog.findIndex((i) => i.name === name);
  if (idx === -1) throw new Error(`Index '${name}' not found`);
  indexCatalog.splice(idx, 1);
  return { nIndexesWas: indexCatalog.length + 1, ok: 1 };
}

// Example 1: Create indexes & list them
console.log("Created:", createIndex({ email: 1 }, { unique: true }));
console.log("Created:", createIndex({ createdAt: -1 }));
console.log("getIndexes():", indexCatalog.map((i) => i.name));

// Example 2: Drop unused index, protect _id_
console.log("dropIndex('createdAt_-1'):", dropIndex("createdAt_-1"));
try {
  dropIndex("_id_");
} catch (err) {
  console.log("Protected _id_:", err.message);
}

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Every collection starts with `_id_` already indexed.
 * 2. Default index names concatenate keys and directions (e.g., `email_1`, `userId_1_status_1`).
 * 3. Calling `createIndex` with an identical definition is idempotent—MongoDB does nothing if it exists.
 * 4. `dropIndex("_id_")` is forbidden; all other custom indexes can be dropped by name or key object.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Created: email_1
 * Created: createdAt_-1
 * getIndexes(): [ '_id_', 'email_1', 'createdAt_-1' ]
 * dropIndex('createdAt_-1'): { nIndexesWas: 3, ok: 1 }
 * Protected _id_: Cannot drop the default _id_ index!
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Run index creation in a dedicated startup/migration script (`scripts/ensure-indexes.js`),
 *   NOT inside API route handlers!
 * - Use `partialFilterExpression` instead of `sparse` on new projects—it's more flexible
 *   (e.g., index only `{ status: "active" }` orders to keep index tiny in RAM).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Creating a `{ unique: true }` index on optional `phone` without `sparse` or `partialFilterExpression`:
 *   two users with missing `phone` both count as `null` and the 2nd insert crashes with E11000!
 * - Calling `createIndex` repeatedly inside request handlers.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why does a unique index fail on two users who both omit the `phone` field?
 *   A: Missing fields are indexed as `null` by default, causing a duplicate key error on `null`.
 *      Fix it using `partialFilterExpression: { phone: { $exists: true } }` or `{ sparse: true }`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `createIndex(keys, opts)`, `getIndexes()`, `dropIndex(name)`.
 * - `_id_` index cannot be dropped.
 * - Use partial unique indexes for optional fields like `phone` or `referralCode`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Create a partial index on `orders` covering ONLY `{ status: "pending" }` sorted by `createdAt: 1`.
 */
