/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Single-Document Atomicity, Write Concern, and Read Concern
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - **Single-document atomicity**: Any update to ONE document (even modifying 5 fields and
 *   an embedded array) succeeds completely or fails completely—no partial state!
 * - **Write Concern (`w`)**: How many replica-set nodes must confirm saving a write before success returns.
 * - **Read Concern**: Freshness/isolation guarantee of read data (e.g., `"majority"` only reads committed data).
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Knowing when single-document atomicity (`findOneAndUpdate`, `$inc` with filter) solves
 * concurrency WITHOUT heavy multi-doc transactions makes your backend simpler and faster.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Stops race conditions (double booking seats, overselling stock) with `findOneAndUpdate`,
 * and avoids losing confirmed financial writes during server failovers (`w: "majority"`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Write Concern is like asking for a delivery signature:
 * - `w: 1`: Driver drops it at the front desk (`fast`, tiny risk if front desk burns down right after).
 * - `w: "majority"`: Confirmed stored in multiple vaults (`safe` for orders & payments!).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Atomic Claim / Stock Deduction without a Transaction!
 * const updated = await db.collection("seats").findOneAndUpdate(
 *   { _id: "seat_12A", bookedBy: null },        // atomic guard condition!
 *   { $set: { bookedBy: "u1", bookedAt: new Date() } },
 *   { returnDocument: "after" }                 // returns updated doc (or null if already taken!)
 * );
 *
 * // Safe Write & Read Concern:
 * await db.collection("payments").insertOne(doc, { writeConcern: { w: "majority", j: true } });
 * await db.collection("payments").findOne({ _id }, { readConcern: { level: "majority" } });
 *
 * // Atomic Stock Deduction (zero transaction needed for 1 product doc!):
 * await db.collection("products").updateOne(
 *   { _id: productId, stock: { $gte: qty } },
 *   { $inc: { stock: -qty } }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Atomic Claim Simulation)
// ============================================================
const seat = { _id: "seat_12A", bookedBy: null };

function atomicBookSeat(userId) {
  // Single atomic check-and-set on ONE document
  if (seat.bookedBy !== null) return null; // condition failed!
  seat.bookedBy = userId;
  return { ...seat };
}

// Simulate two users racing for the exact same seat
const resAsha = atomicBookSeat("user_asha");
const resRohan = atomicBookSeat("user_rohan");

console.log("Asha attempt:", resAsha);
console.log("Rohan attempt (null -> already booked!):", resRohan);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `findOneAndUpdate` checks `{ _id: "seat_12A", bookedBy: null }` AND sets `bookedBy`
 *    in ONE indivisible atomic step inside MongoDB.
 * 2. Asha wins and gets `{ _id: "seat_12A", bookedBy: "user_asha" }`.
 * 3. Rohan arrives right after: the filter `bookedBy: null` no longer matches, so MongoDB returns `null`!
 * 4. Setting `writeConcern: { w: "majority" }` ensures most replica nodes persisted the write.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Asha attempt: { _id: 'seat_12A', bookedBy: 'user_asha' }
 * Rohan attempt (null -> already booked!): null
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Claiming a job from a queue (`{ status: "queued" }` -> `{ $set: { status: "processing" } }`).
 * - Deducting stock (`{ _id, stock: { $gte: qty } }` -> `{ $inc: { stock: -qty } }`).
 * - Generating auto-increment invoice numbers atomically (`$inc: { seq: 1 }`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Doing `findOne()` -> check `if (seat.bookedBy === null)` -> `updateOne()` in two steps (race condition!).
 * - Using `w: 0` (fire-and-forget) for important user data—you won't even know if the write failed!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: How do you reserve limited stock or claim a unique ticket in MongoDB without double-booking?
 *   A: Put the condition inside the `findOneAndUpdate` or `updateOne` filter (e.g., `stock: { $gte: qty }`)
 *      so checking and updating happen as one atomic single-document operation.
 * - Q: What is `w: "majority"`?
 *   A: A write concern requiring the primary and a majority of replica-set members to acknowledge
 *      a write, preventing data loss on primary failover.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Put preconditions (`stock >= qty`, `status === "queued"`) inside the `update` filter!
 * - `findOneAndUpdate` checks, updates, and returns the doc atomically (`returnDocument: "after"`).
 * - `w: "majority"` = durable writes; default in modern MongoDB Atlas is already `"majority"`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `findOneAndUpdate` call to decrement a coupon's `usesRemaining` only if `usesRemaining > 0`.
 */
