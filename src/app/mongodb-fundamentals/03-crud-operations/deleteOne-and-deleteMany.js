/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * deleteOne() and deleteMany() in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `deleteOne(filter)`: Removes AT MOST ONE document matching the filter (the first match).
 * - `deleteMany(filter)`: Removes ALL documents matching the filter.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Deleting expired sessions, removing items from a shopping cart, cleaning up
 * test records, or handling user account deletion requests.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Gives explicit control over single-record deletion vs bulk deletion, preventing
 * accidental mass deletion when you only meant to remove one item.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * - `deleteOne`: Shredding one specific invoice by its invoice number.
 * - `deleteMany`: Emptying every unread promotional email in your Spam folder at once.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.cartItems.deleteOne({ _id: ObjectId("..."), userId: "u1" });
 * db.sessions.deleteMany({ expiresAt: { $lt: new Date() } });
 *
 * // Node.js driver:
 * const res = await db.collection("orders").deleteOne({ _id: orderId });
 * // res => { acknowledged: true, deletedCount: 1 }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
let sessions = [
  { _id: "s1", userId: "u1", expired: true },
  { _id: "s2", userId: "u1", expired: false },
  { _id: "s3", userId: "u2", expired: true },
  { _id: "s4", userId: "u3", expired: true },
];

function deleteOne(collection, filter) {
  const idx = collection.findIndex((doc) =>
    Object.entries(filter).every(([k, v]) => doc[k] === v)
  );
  if (idx === -1) return { acknowledged: true, deletedCount: 0 };
  collection.splice(idx, 1);
  return { acknowledged: true, deletedCount: 1 };
}

function deleteMany(collection, filter) {
  let deletedCount = 0;
  for (let i = collection.length - 1; i >= 0; i--) {
    const matches = Object.entries(filter).every(([k, v]) => collection[i][k] === v);
    if (matches) {
      collection.splice(i, 1);
      deletedCount++;
    }
  }
  return { acknowledged: true, deletedCount };
}

// Example 1: Delete one specific session safely
const del1 = deleteOne(sessions, { _id: "s1" });
console.log("Example 1 deleteOne(_id:'s1'):", del1);

// Example 2: Clean up all remaining expired sessions
const del2 = deleteMany(sessions, { expired: true });
console.log("Example 2 deleteMany({ expired: true }):", del2);
console.log("Remaining sessions:", sessions);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `deleteOne(sessions, { _id: "s1" })` finds `s1` and removes only that 1 record (`deletedCount: 1`).
 * 2. `deleteMany(sessions, { expired: true })` removes `s3` and `s4` (`deletedCount: 2`).
 * 3. `s2` (`expired: false`) remains in the collection.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 deleteOne(_id:'s1'): { acknowledged: true, deletedCount: 1 }
 * Example 2 deleteMany({ expired: true }): { acknowledged: true, deletedCount: 2 }
 * Remaining sessions: [ { _id: 's2', userId: 'u1', expired: false } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Ownership-checked delete: `deleteOne({ _id: postId, authorId: currentUserId })`.
 *   If `deletedCount === 0`, return 404 or 403!
 * - Soft delete alternative: `updateOne({ _id }, { $set: { isDeleted: true, deletedAt: new Date() } })`
 *   when audit history or "undo" is needed.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Running `db.users.deleteMany({})` (empty filter!) deletes EVERY document in the collection!
 * - Using hard delete on financial orders or invoices instead of soft delete (`isDeleted: true`).
 * - Calling `deleteOne` without checking ownership (`userId`) in API routes.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: `deleteMany({})` vs `drop()`?
 *   A: `deleteMany({})` deletes documents one by one and KEEPS the collection and its indexes;
 *      `drop()` removes the entire collection AND all its indexes much faster.
 * - Q: What is soft delete vs hard delete?
 *   A: Hard delete (`deleteOne`) removes the document permanently; soft delete marks a flag like
 *      `deletedAt` so records can still be audited or restored.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Both return `{ acknowledged: true, deletedCount: number }`.
 * - Empty filter `{}` in `deleteMany({})` wipes all documents while preserving indexes.
 * - Prefer soft deletes for critical business data (orders, invoices, users).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. In an API `DELETE /notes/:id`, why should your filter be `{ _id: noteId, ownerId: reqUserId }`?
 * 2. When would you use `collection.drop()` instead of `collection.deleteMany({})`?
 */
