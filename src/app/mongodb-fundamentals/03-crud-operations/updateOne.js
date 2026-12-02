/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * updateOne() in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * updateOne(filter, update, options) finds the FIRST document matching `filter`
 * and modifies only the specified fields using update operators like `$set` or `$inc`.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Applications constantly modify single records—changing a user's email,
 * marking one order as "shipped", or incrementing a product's view count—
 * without replacing the entire document or touching other records.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Prevents overwriting unrelated fields in a document when updating one value,
 * and stops at the first match instead of accidentally changing multiple documents.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Imagine updating a single line on one patient's hospital form with correction tape
 * instead of throwing away the whole form and rewriting every field from scratch.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.users.updateOne(
 *   { email: "asha@example.com" },
 *   { $set: { role: "admin" }, $currentDate: { updatedAt: true } }
 * );
 *
 * // Node.js driver:
 * const result = await db.collection("users").updateOne(
 *   { _id: userId },
 *   { $set: { isVerified: true } }
 * );
 * // result => { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const usersCollection = [
  { _id: "u1", name: "Asha", plan: "free", logins: 4, active: true },
  { _id: "u2", name: "Rohan", plan: "free", logins: 1, active: true },
];

function updateOne(collection, filter, update) {
  const doc = collection.find((item) =>
    Object.entries(filter).every(([k, v]) => item[k] === v)
  );
  if (!doc) return { acknowledged: true, matchedCount: 0, modifiedCount: 0 };

  let modifiedCount = 0;
  if (update.$set) {
    for (const [k, v] of Object.entries(update.$set)) {
      if (doc[k] !== v) modifiedCount = 1;
      doc[k] = v;
    }
  }
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) {
      doc[k] = (doc[k] || 0) + v;
      if (v !== 0) modifiedCount = 1;
    }
  }
  return { acknowledged: true, matchedCount: 1, modifiedCount };
}

// Example 1: Upgrade one user's plan and increment logins
const res1 = updateOne(
  usersCollection,
  { _id: "u1" },
  { $set: { plan: "pro" }, $inc: { logins: 1 } }
);
console.log("Example 1 result:", res1);
console.log("Updated u1:", usersCollection[0]);

// Example 2: Idempotent update (setting the exact same value)
const res2 = updateOne(usersCollection, { _id: "u1" }, { $set: { plan: "pro" } });
console.log("Example 2 result (matched but not modified):", res2);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `updateOne` scans until the first document matches `{ _id: "u1" }`.
 * 2. `$set` overwrites `plan` to `"pro"` while keeping `name` and `active` intact.
 * 3. `$inc` adds `1` to `logins` (4 -> 5).
 * 4. In Example 2, `plan` is already `"pro"`, so MongoDB reports `matchedCount: 1`
 *    and `modifiedCount: 0`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 result: { acknowledged: true, matchedCount: 1, modifiedCount: 1 }
 * Updated u1: { _id: 'u1', name: 'Asha', plan: 'pro', logins: 5, active: true }
 * Example 2 result (matched but not modified): { acknowledged: true, matchedCount: 1, modifiedCount: 0 }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Updating user profile fields (`PATCH /users/:id`).
 * - Marking an order status from `"pending"` to `"paid"`.
 * - Incrementing `stock` or `likeCount` safely with `$inc`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Forgetting `$set`: `updateOne({ _id }, { plan: "pro" })` throws an error in modern MongoDB!
 * - Confusing `matchedCount` vs `modifiedCount`: a document can match without changing.
 * - Updating by a non-unique field like `{ plan: "free" }`—only ONE arbitrary match changes.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Difference between `matchedCount` and `modifiedCount`?
 *   A: `matchedCount` is documents matching the filter; `modifiedCount` is how many actually changed values.
 * - Q: Why is `updateOne` safer with `_id`?
 *   A: `_id` is unique and indexed, guaranteeing deterministic O(log n) lookup of the exact record.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `updateOne(filter, update)` updates AT MOST 1 document.
 * - Always requires update operators (`$set`, `$inc`, `$unset`, etc.).
 * - Returns `{ acknowledged, matchedCount, modifiedCount }`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `mongosh` query to update user `_id: "u2"` to `{ active: false }` and add `deactivatedReason: "user_request"`.
 * 2. Why might `updateOne({ email }, { $set: { email } })` return `modifiedCount: 0`?
 */
