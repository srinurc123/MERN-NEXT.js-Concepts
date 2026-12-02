/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Upsert (`upsert: true`) in MongoDB
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * "Upsert" = Update + Insert. When `{ upsert: true }` is passed to `updateOne`,
 * `updateMany`, or `replaceOne`:
 * - If a document matches the filter -> MongoDB updates it.
 * - If NO document matches -> MongoDB creates and inserts a new document!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Without upsert, you would have to do:
 * 1. `findOne()` to check if the record exists.
 * 2. `if (exists) updateOne() else insertOne()`.
 * That takes 2 queries AND has a race condition if two requests run at the same time!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Eliminates the "check-then-insert" race condition and halves network calls for
 * idempotent create-or-update workflows (analytics counters, user preferences, sync jobs).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Checking a hotel guest list: if the guest already has a tab, add today's room
 * service charge; if they don't have a tab yet, open a new tab with that charge.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.dailyViews.updateOne(
 *   { page: "/pricing", date: "2026-04-01" },
 *   { $inc: { views: 1 }, $setOnInsert: { createdAt: new Date() } },
 *   { upsert: true }
 * );
 *
 * // Node.js driver:
 * const res = await db.collection("dailyViews").updateOne(
 *   { page: "/pricing", date: "2026-04-01" },
 *   { $inc: { views: 1 } },
 *   { upsert: true }
 * );
 * // If inserted: res.upsertedId holds the new _id, upsertedCount: 1
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const dailyStats = [{ _id: 1, page: "/home", date: "2026-04-01", views: 10 }];
let nextId = 2;

function updateOneWithUpsert(collection, filter, update, options = {}) {
  let doc = collection.find((d) =>
    Object.entries(filter).every(([k, v]) => d[k] === v)
  );

  if (!doc) {
    if (!options.upsert) {
      return { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };
    }
    // New doc combines equality filter fields (skipping $ operators) + $setOnInsert + update operators
    const equalityFields = Object.fromEntries(
      Object.entries(filter).filter(([, v]) => typeof v !== "object" || v === null)
    );
    doc = { _id: nextId++, ...equalityFields };
    if (update.$setOnInsert) Object.assign(doc, update.$setOnInsert);
    if (update.$set) Object.assign(doc, update.$set);
    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) doc[k] = (doc[k] || 0) + v;
    }
    collection.push(doc);
    return {
      acknowledged: true,
      matchedCount: 0,
      modifiedCount: 0,
      upsertedCount: 1,
      upsertedId: doc._id,
    };
  }

  // Existing document: $setOnInsert is IGNORED!
  if (update.$set) Object.assign(doc, update.$set);
  if (update.$inc) {
    for (const [k, v] of Object.entries(update.$inc)) doc[k] = (doc[k] || 0) + v;
  }
  return { acknowledged: true, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 };
}

// Example 1: Page "/pricing" doesn't exist yet -> inserts new doc with createdBy
const r1 = updateOneWithUpsert(
  dailyStats,
  { page: "/pricing", date: "2026-04-01" },
  { $inc: { views: 1 }, $setOnInsert: { createdBy: "tracker" } },
  { upsert: true }
);
console.log("Example 1 (Insert branch):", r1);

// Example 2: Second hit on "/pricing" -> updates existing doc, ignores $setOnInsert
const r2 = updateOneWithUpsert(
  dailyStats,
  { page: "/pricing", date: "2026-04-01" },
  { $inc: { views: 1 }, $setOnInsert: { createdBy: "should-not-overwrite" } },
  { upsert: true }
);
console.log("Example 2 (Update branch):", r2);
console.log("Current dailyStats:", dailyStats);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. First call doesn't find `{ page: "/pricing", date: "2026-04-01" }`.
 * 2. Because `upsert: true`, MongoDB builds a new doc from the filter fields (`page`, `date`),
 *    applies `$setOnInsert`, and increments `views` from 0 to 1.
 * 3. Second call finds that document, increments `views` to 2, and skips `$setOnInsert`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Insert branch): { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: 2 }
 * Example 2 (Update branch): { acknowledged: true, matchedCount: 1, modifiedCount: 1, upsertedCount: 0 }
 * Current dailyStats: [ { _id: 1, ... }, { _id: 2, page: '/pricing', date: '2026-04-01', createdBy: 'tracker', views: 2 } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Daily page view / rate-limit counters.
 * - Syncing external webhook events idempotently (`externalEventId` filter).
 * - Creating or updating shopping cart items `{ userId, productId }`.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Thinking `upsert: true` prevents duplicates without a unique index: two concurrent
 *   requests can BOTH fail to find a match and BOTH insert unless a unique index protects it!
 * - Updating `createdAt` with `$set` instead of `$setOnInsert` (which overwrites `createdAt` every time).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What does `$setOnInsert` do?
 *   A: Sets fields ONLY when an upsert inserts a new document; ignored when an existing document matches.
 * - Q: Where do the initial fields come from during an upsert?
 *   A: Equality conditions from the `filter` PLUS `$set`, `$setOnInsert`, and `$inc` from the update.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `{ upsert: true }` = update if found, insert if not found.
 * - Pair with `$setOnInsert` for fields like `createdAt`.
 * - Back it with a unique index on the filter fields to prevent race-condition duplicates.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write an upsert command for a shopping cart item `{ userId: "u1", sku: "BOOK-1" }` that sets
 *    `addedAt` only on creation and increments `qty` by 1.
 */
