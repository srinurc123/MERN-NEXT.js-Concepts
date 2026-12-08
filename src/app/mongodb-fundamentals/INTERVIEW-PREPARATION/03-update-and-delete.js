/*
===============================================================================
  FILE: 03-update-and-delete.js
  TOPICS: updateOne, updateMany, replaceOne, Upsert, findOneAndUpdate, Soft Delete
  QUESTIONS:
    5. updateOne, updateMany, replaceOne, upsert and findOneAndUpdate
    6. deleteOne, deleteMany and the soft delete pattern
===============================================================================
*/

// ============================================================================
// QUESTION 5: updateOne, updateMany, replaceOne, upsert and findOneAndUpdate (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests knowing when an update modifies specific fields vs overwrites the entire document,
   how `upsert` creates missing records atomically with `$setOnInsert`, and how `findOneAndUpdate`
   prevents race conditions while returning the updated document.

3. What problem it solves:
   Safely updating profiles without wiping other fields, atomically incrementing counters/stock
   with conditions, and implementing "create if not exists, else update" in one round-trip.

4. Explanation in simple English:
   - **`updateOne(filter, update, opts)`**: modifies ONLY the first matching doc using update operators (`$set`, `$inc`),
     returning `{ matchedCount, modifiedCount, upsertedId }` (NOT the document itself).
   - **`updateMany(filter, update, opts)`**: applies the update to ALL matching documents.
   - **`replaceOne(filter, replacementDoc, opts)`**: swaps out the **entire** document body (preserving `_id`)—NO `$set` allowed!
   - **`upsert: true`**: if NO document matches `filter`, inserts a new one combining `filter` equality fields + `update`
     (use `$setOnInsert` for fields that should only be set on creation, like `createdAt`!).
   - **`findOneAndUpdate(filter, update, opts)`**: atomically finds, updates, and **returns** the document
     (`returnDocument: "after"` in `mongosh`/driver; `{ new: true }` in Mongoose!).

5. Sample data (`use accounts_db`):
*/
const sampleWallets = [
  { _id: "w1", owner: "Aarav", balance: 500, tier: "silver" },
  { _id: "w2", owner: "Priya", balance: 1200, tier: "silver" },
  { _id: "w3", owner: "Rohan", balance: 50, tier: "basic" },
];

/*
6. Query / code (mongosh + Node.js driver + Mongoose + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use accounts_db;
   db.wallets.insertMany([
     { _id: "w1", owner: "Aarav", balance: 500, tier: "silver" },
     { _id: "w2", owner: "Priya", balance: 1200, tier: "silver" },
     { _id: "w3", owner: "Rohan", balance: 50, tier: "basic" }
   ]);

   // WRONG WAY: Using replaceOne when you only meant to update `balance` (wipes `owner` and `tier`!)
   // db.wallets.replaceOne({ _id: "w1" }, { balance: 600 }); // DANGER: `owner` and `tier` are GONE!

   // RIGHT WAY 1: updateOne with $set / $inc (preserves untouched fields)
   db.wallets.updateOne({ _id: "w1" }, { $inc: { balance: 100 } });

   // RIGHT WAY 2: updateMany for bulk status upgrade
   db.wallets.updateMany({ balance: { $gte: 500 } }, { $set: { tier: "gold" } });

   // RIGHT WAY 3: Upsert with $setOnInsert (only sets `createdAt` when newly inserted)
   db.wallets.updateOne(
     { _id: "w4" },
     {
       $set: { owner: "Neha", tier: "basic" },
       $inc: { balance: 200 },
       $setOnInsert: { createdAt: new Date("2026-04-01T00:00:00Z") }
     },
     { upsert: true }
   );

   // RIGHT WAY 4: Atomic conditional deduct returning UPDATED document
   db.wallets.findOneAndUpdate(
     { _id: "w2", balance: { $gte: 300 } },
     { $inc: { balance: -300 } },
     { returnDocument: "after" }
   );

   // --- Node.js (`mongodb` driver) equivalent ---
   // const updated = await db.collection("wallets").findOneAndUpdate(
   //   { _id: "w2", balance: { $gte: 300 } },
   //   { $inc: { balance: -300 } },
   //   { returnDocument: "after" }
   // );

   // --- Mongoose equivalent ---
   // const updated = await Wallet.findOneAndUpdate(
   //   { _id: "w2", balance: { $gte: 300 } },
   //   { $inc: { balance: -300 } },
   //   { new: true, runValidators: true } // Note: Mongoose uses `new: true` (or `returnDocument: 'after'`)
   // );

7. Expected output:
   - `updateOne` (`w1`): `{ acknowledged: true, matchedCount: 1, modifiedCount: 1 }` (`w1.balance` becomes `600`).
   - `updateMany` (`balance >= 500`): `{ matchedCount: 2, modifiedCount: 2 }` (`w1` and `w2` become `tier: "gold"`).
   - `upsert` (`w4`): `{ acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedId: "w4" }`.
   - `findOneAndUpdate` (`w2`): returns `{ _id: "w2", owner: "Priya", balance: 900, tier: "gold" }`.

8. How it works internally:
   - Every single-document write (`updateOne`, `findOneAndUpdate`, `replaceOne`) acquires an atomic document-level write lock in WiredTiger,
     so checking `balance >= 300` and decrementing `-300` in `findOneAndUpdate` happens atomically—impossible for two concurrent requests to double-spend!
   - `updateMany` is NOT atomic as a whole across all matched documents (each individual doc update is atomic, unless wrapped in a transaction).

9. Edge cases and gotchas:
   - `matchedCount: 1, modifiedCount: 0`: happens when the document matched `filter`, but `$set` wrote the exact same value it already had! (Use `matchedCount === 0` to detect "404 Not Found", NOT `modifiedCount === 0`!)
   - `findOneAndUpdate` returns the **OLD (pre-update)** document by default unless you pass `returnDocument: "after"` (`new: true` in Mongoose)!
   - Upsert race condition: two concurrent upserts on a non-unique field can insert two docs unless backed by a **unique index**!

10. Performance notes:
    - Always index the `filter` fields (especially in `findOneAndUpdate` and `updateMany`).
    - SQL comparison: `UPDATE wallets SET balance = balance - 300 WHERE id = 'w2' AND balance >= 300 RETURNING *;`

11. Common follow-up questions:
    - Q: Why use `findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })` instead of `findOne()` + JS check + `updateOne()`?
      A: Separate read-then-write creates a race condition (TOCTOU) where two concurrent buyers both read `stock = 1` and oversell to `-1`!
    - Q: What is the difference between `updateOne` and `replaceOne`?
      A: `updateOne` requires update operators (`$set`) and modifies specific fields; `replaceOne` forbids `$` operators and replaces the entire document except `_id`.
    - Q: Why does Mongoose `findOneAndUpdate` skip schema validators by default?
      A: For historical performance reasons—always pass `{ new: true, runValidators: true }` in Mongoose!

12. Mistakes to avoid:
    - Checking `if (result.modifiedCount === 0) return 404` (updating a user with the exact same name returns `matchedCount: 1, modifiedCount: 0`!).
    - Forgetting `{ returnDocument: "after" }` / `{ new: true }` and wondering why the returned object still has the old value.

13. One-line answer:
    "`updateOne`/`updateMany` modify specific fields via `$` operators, `replaceOne` overwrites the whole document, `upsert: true` inserts if missing, and `findOneAndUpdate` atomically updates and returns the document (pass `returnDocument: 'after'`)."
*/


// ============================================================================
// QUESTION 6: deleteOne, deleteMany and the soft delete pattern (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests basic deletion commands (`deleteOne` / `deleteMany`), understanding why hard deletes
   break audit trails/analytics/undo, and knowing how to implement Soft Delete cleanly
   (including partial unique indexes!).

3. What problem it solves:
   Safely removing records while preserving order history, regulatory audit logs,
   trash/restore UX, and avoiding broken references in other collections.

4. Explanation in simple English:
   - **`deleteOne(filter)`**: deletes the first matching document, returning `{ acknowledged: true, deletedCount: 0 | 1 }`.
   - **`deleteMany(filter)`**: deletes ALL matching documents (passing `{}` wipes the entire collection!).
   - **Soft Delete Pattern**: Instead of calling `deleteOne()`, add `isDeleted: true` and `deletedAt: new Date()`
     using `updateOne`! Normal queries filter `{ isDeleted: { $ne: true } }` (or `{ deletedAt: null }`),
     and a Mongoose `pre(/^find/)` hook or repository helper can apply that filter automatically.

5. Sample data (`use accounts_db`):
*/
const sampleOrders = [
  { _id: "o1", userId: "u1", total: 100, isDeleted: false, deletedAt: null },
  { _id: "o2", userId: "u1", total: 250, isDeleted: false, deletedAt: null },
  { _id: "o3", userId: "u2", total: 75, isDeleted: true, deletedAt: new Date("2026-03-20T10:00:00Z") },
];

/*
6. Query / code (mongosh + Node.js driver + Soft Delete + Unique Email Gotcha):

   // --- mongosh (fresh database setup) ---
   use accounts_db;
   db.orders.insertMany([
     { _id: "o1", userId: "u1", total: 100, isDeleted: false, deletedAt: null },
     { _id: "o2", userId: "u1", total: 250, isDeleted: false, deletedAt: null },
     { _id: "o3", userId: "u2", total: 75, isDeleted: true, deletedAt: ISODate("2026-03-20T10:00:00Z") }
   ]);

   // Hard delete one document
   db.orders.deleteOne({ _id: "o3" });

   // WRONG WAY (dangerous!): Passing empty filter `{}` deletes EVERY document in the collection!
   // db.orders.deleteMany({});

   // RIGHT WAY (Soft Delete): Mark as deleted instead of destroying audit history
   db.orders.updateOne(
     { _id: "o2", isDeleted: false },
     { $set: { isDeleted: true, deletedAt: new Date("2026-04-01T12:00:00Z") } }
   );

   // Query only active (non-deleted) orders
   db.orders.find({ isDeleted: { $ne: true } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const softRes = await db.collection("orders").updateOne(
   //   { _id: "o2", isDeleted: false },
   //   { $set: { isDeleted: true, deletedAt: new Date() } }
   // );
   // if (softRes.matchedCount === 0) throw new Error("Order not found or already deleted");

7. Expected output:
   - `db.orders.deleteOne({ _id: "o3" })` -> `{ acknowledged: true, deletedCount: 1 }`.
   - `db.orders.updateOne({ _id: "o2", isDeleted: false }, ...)` -> `{ acknowledged: true, matchedCount: 1, modifiedCount: 1 }`.
   - `db.orders.find({ isDeleted: { $ne: true } })` -> returns `[ { _id: "o1", userId: "u1", total: 100, isDeleted: false, deletedAt: null } ]`.

8. How it works internally:
   - `deleteOne`/`deleteMany` removes the document from WiredTiger storage AND removes its keys from every index on the collection (and writes an oplog entry for replica sets).
   - Note: WiredTiger marks deleted disk blocks as reusable inside the collection file, rather than shrinking file size on the OS filesystem immediately (unless `compact` runs).

9. Edge cases and gotchas:
   - **Soft Delete + Unique Index Trap**: If user `"alice@x.com"` is soft-deleted (`isDeleted: true`) and later signs up again with `"alice@x.com"`, a normal `{ email: 1 }, { unique: true }` index throws `E11000`!
     **Fix**: Create a **Partial Unique Index**: `db.users.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } })`!
   - **Auto-purging Soft Deletes**: Add a TTL index on `deletedAt` (`expireAfterSeconds: 30 * 86400`) to automatically hard-delete records 30 days after soft deletion!
   - Missing `isDeleted` field on legacy docs: query `{ isDeleted: { $ne: true } }` matches both `false` AND missing fields, whereas `{ isDeleted: false }` misses docs without the field!

10. Performance notes:
    - Include `isDeleted` in compound indexes (`{ isDeleted: 1, userId: 1 }`) or use a partial index `{ partialFilterExpression: { isDeleted: false } }` so indexes stay small!
    - SQL comparison: `UPDATE orders SET is_deleted = true, deleted_at = NOW() WHERE id = 'o2';`

11. Common follow-up questions:
    - Q: How do you let a user re-register with the same email after soft-deleting their old account?
      A: Use a **Partial Unique Index** with `partialFilterExpression: { isDeleted: false }` so uniqueness applies only to active accounts!
    - Q: How can you enforce soft-delete filtering globally in Mongoose without repeating `isDeleted: false` in every query?
      A: Add a `schema.pre(/^find/, function() { this.where({ isDeleted: { $ne: true } }); })` middleware hook (with an opt-out flag like `getFilter().includeDeleted`).
    - Q: When IS hard delete (`deleteOne`) required despite audit needs?
      A: GDPR / CCPA "Right to be Forgotten" requests—or anonymize PII fields (`email: null, name: "Deleted User"`) while keeping anonymous order totals!

12. Mistakes to avoid:
    - Calling `db.collection.deleteMany({})` without checking for an empty filter in dynamic delete helpers.
    - Putting a normal `unique: true` index on `email` alongside soft delete without `partialFilterExpression`.

13. One-line answer:
    "`deleteOne`/`deleteMany` permanently remove documents, whereas the soft-delete pattern sets `isDeleted: true` and `deletedAt` via `updateOne`—paired with `{ isDeleted: { $ne: true } }` queries and partial unique indexes."
*/

if (require.main === module) {
  console.log("03-update-and-delete loaded:");
  console.log(
    "Active orders:",
    sampleOrders.filter((o) => o.isDeleted !== true).map((o) => o._id)
  );
}
