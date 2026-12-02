/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Unique Constraints and Data Integrity (E11000 & App + DB Guardrails)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * In MongoDB, uniqueness is NOT declared inside `$jsonSchema`—it is enforced using
 * a UNIQUE INDEX (`{ unique: true }`), paired with `E11000` duplicate-key error handling!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Checking `await users.findOne({ email })` in Node.js before `insertOne` is NOT enough:
 * two simultaneous signup requests can BOTH see `null` and BOTH insert the same email!
 * Only a database unique index prevents duplicates under concurrency.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Eliminates race-condition duplicate accounts, duplicate order invoice numbers, or
 * duplicate Many:Many memberships (`{ userId, orgId }`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Checking if a seat looks empty and trying to sit down vs the airline ticketing
 * system locking Seat 12A so only ONE boarding pass can ever exist for 12A.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // 1. Single unique field:
 * db.users.createIndex({ email: 1 }, { unique: true });
 *
 * // 2. Compound unique constraint (one review per user per product!):
 * db.reviews.createIndex({ userId: 1, productId: 1 }, { unique: true });
 *
 * // 3. Handle duplicate error code 11000 in Node.js:
 * try {
 *   await db.collection("users").insertOne(newUser);
 * } catch (err) {
 *   if (err.code === 11000) {
 *     // Return HTTP 409 Conflict: "Email already registered"
 *   }
 * }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Race-Condition & Integrity Demo)
// ============================================================
const users = [];
const uniqueEmailIndex = new Set();

function insertUserSafely(user) {
  // Normalize email to lowercase first so "Asha@Ex.com" and "asha@ex.com" don't both slip in!
  const normalizedEmail = user.email.trim().toLowerCase();
  if (uniqueEmailIndex.has(normalizedEmail)) {
    const err = new Error(`E11000 duplicate key error collection: app.users index: email_1 dup key: { email: "${normalizedEmail}" }`);
    err.code = 11000;
    throw err;
  }
  uniqueEmailIndex.add(normalizedEmail);
  users.push({ ...user, email: normalizedEmail });
  return { inserted: true, email: normalizedEmail };
}

// Example 1: First signup succeeds
console.log("Signup 1:", insertUserSafely({ name: "Asha", email: "Asha@Example.com" }));

// Example 2: Duplicate signup (even with different casing) throws E11000
try {
  insertUserSafely({ name: "Fake Asha", email: "asha@example.com" });
} catch (err) {
  if (err.code === 11000) {
    console.log("Signup 2 blocked (HTTP 409 Conflict):", err.message);
  }
}

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Always normalize strings (`trim().toLowerCase()`) before inserting emails/usernames,
 *    because standard B-tree indexes are case-sensitive (`"Asha@x"` != `"asha@x"`).
 * 2. The unique index checks uniqueness atomically at write time.
 * 3. Duplicate writes reject with MongoDB error code `11000`, which APIs map to `409 Conflict`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Signup 1: { inserted: true, email: 'asha@example.com' }
 * Signup 2 blocked (HTTP 409 Conflict): E11000 duplicate key error ...
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Unique emails, usernames, invoice numbers, and webhook idempotency keys.
 * - Compound unique index on `{ studentId: 1, courseId: 1 }` so a student can't enroll twice.
 * - Remember MongoDB has NO SQL foreign-key `ON DELETE CASCADE`: when deleting a parent,
 *   clean up or soft-delete referenced child docs in app code (or a transaction)!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Relying ONLY on `findOne()` before `insertOne()` without a unique index -> race condition bugs!
 * - Expecting MongoDB to enforce uniqueness across case variations without normalizing or using collation.
 * - Forgetting that MongoDB does NOT automatically enforce foreign-key integrity (`userId` existing in `users`).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why isn't `findOne({ email })` before `insertOne()` enough to prevent duplicates?
 *   A: Race conditions! Two concurrent requests can both pass `findOne()` before either inserts.
 *      A unique index `{ unique: true }` enforces uniqueness atomically inside MongoDB (`E11000`).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Uniqueness = `createIndex({ field: 1 }, { unique: true })`.
 * - Catch `err.code === 11000` -> return HTTP `409 Conflict`.
 * - Normalize emails before saving; MongoDB has no built-in foreign-key cascade.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. How do you ensure a user can only "like" a post once in a `likes` collection?
 */
