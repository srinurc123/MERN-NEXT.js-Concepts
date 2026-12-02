/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * updateMany() in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * updateMany(filter, update, options) updates ALL documents in a collection
 * that match the `filter` criteria using update operators (`$set`, `$inc`, `$unset`).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Bulk operations—like applying a 10% discount to all electronics products,
 * marking expired trials as inactive, or backfilling a new default field—
 * would be too slow if updated one document at a time from Node.js.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Avoids N+1 network round-trips when modifying hundreds or thousands of matching
 * documents by performing the update directly on the MongoDB server in one call.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Putting a "20% OFF" sticker across the entire winter jacket rack at once
 * instead of ringing up and changing each jacket individually at the register.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.products.updateMany(
 *   { category: "electronics", inStock: true },
 *   { $set: { onSale: true }, $mul: { price: 0.9 } }
 * );
 *
 * // Node.js driver:
 * const result = await db.collection("notifications").updateMany(
 *   { userId: "u1", read: false },
 *   { $set: { read: true } }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const notifications = [
  { _id: "n1", userId: "u1", text: "Welcome!", read: false },
  { _id: "n2", userId: "u1", text: "New comment", read: false },
  { _id: "n3", userId: "u2", text: "Order shipped", read: false },
  { _id: "n4", userId: "u1", text: "Password changed", read: true },
];

function updateMany(collection, filter, update) {
  let matchedCount = 0;
  let modifiedCount = 0;

  for (const doc of collection) {
    const matches = Object.entries(filter).every(([k, v]) => doc[k] === v);
    if (!matches) continue;

    matchedCount++;
    if (update.$set) {
      let changed = false;
      for (const [k, v] of Object.entries(update.$set)) {
        if (doc[k] !== v) {
          doc[k] = v;
          changed = true;
        }
      }
      if (changed) modifiedCount++;
    }
  }
  return { acknowledged: true, matchedCount, modifiedCount };
}

// Example 1: Mark all unread notifications for user u1 as read
const res = updateMany(notifications, { userId: "u1", read: false }, { $set: { read: true } });
console.log("Example 1 (Mark all read for u1):", res);
console.log("Notifications state:", notifications);

// Example 2: Passing empty filter {} updates every document (add schema field)
const resAll = updateMany(notifications, {}, { $set: { archived: false } });
console.log("Example 2 (Backfill all docs):", resAll);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Example 1 filters `{ userId: "u1", read: false }`, matching `n1` and `n2`.
 * 2. Both receive `read: true`, returning `matchedCount: 2, modifiedCount: 2`.
 * 3. `n3` (different user) and `n4` (already `read: true`) are untouched.
 * 4. Example 2 uses `{}` as the filter, matching all 4 documents to backfill `archived: false`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Mark all read for u1): { acknowledged: true, matchedCount: 2, modifiedCount: 2 }
 * Notifications state: [ ...n1(read:true), n2(read:true), n3(read:false), n4(read:true) ]
 * Example 2 (Backfill all docs): { acknowledged: true, matchedCount: 4, modifiedCount: 4 }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - "Mark all as read" button in inbox/notifications.
 * - Expiring old sessions or coupons via a scheduled cron job.
 * - Migrating/backfilling a new default property across existing documents.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Passing `{}` accidentally as the filter and modifying the entire collection!
 * - Expecting `updateMany` across multiple documents to be a single all-or-nothing transaction:
 *   each individual document update is atomic, NOT the whole batch (unless inside a transaction).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Is `updateMany` atomic across all matched documents?
 *   A: No. Each single-document write is atomic, but other reads/writes can interleave
 *      between documents unless wrapped in a multi-document transaction.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `updateMany(filter, update)` modifies ALL matching documents.
 * - `{}` matches every document—double-check filters before running in production.
 * - Use `$set`, `$inc`, `$unset` inside `update`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `mongosh` command to give a `$5` bonus (`$inc`) to every employee with `{ department: "Support" }`.
 * 2. Check with `find()` first before running `updateMany()` in production—why is that a good habit?
 */
