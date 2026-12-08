/*
===============================================================================
  FILE: 20-duplicates-and-uniqueness.js
  TOPICS: Unique Indexes, E11000 Errors, Sparse/Partial Unique Indexes, Deduplicating Collections
  QUESTIONS:
   39. Unique indexes, duplicate key errors (E11000) and how to handle them
   40. Find and remove duplicate documents using aggregation
===============================================================================
*/

// ============================================================================
// QUESTION 39: Unique indexes, duplicate key errors (E11000) and how to handle them (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests atomic uniqueness enforcement at the database layer (vs race-prone app checks),
   diagnosing `E11000`, and handling optional fields (`sparse` / `partialFilterExpression`!)
   where two users both have `phone: null` or missing `phone`!

3. What problem it solves:
   Prevents duplicate emails/usernames/invoices under concurrent traffic and gracefully
   maps database conflicts into HTTP `409 Conflict` responses.

4. Explanation in simple English:
   - **Unique Index (`createIndex({ email: 1 }, { unique: true })`)**: rejects any second document
     with the same `email` with error code **`11000`** (`E11000 duplicate key error`).
   - **Why app-level `findOne()` before `insertOne()` fails**: Under concurrent requests,
     two signups can BOTH check `findOne({ email }) === null` and BOTH insert! Only a unique index is atomic.
   - **Optional Field (`null` / missing) Trap**:
     In a normal unique index on `phone`, MongoDB indexes missing fields as `null`! So a **second**
     user without a `phone` crashes with `E11000 dup key: { phone: null }`!
     **Fix**: Use a **Partial Unique Index** (`partialFilterExpression: { phone: { $type: "string" } }`)
     or `sparse: true` (note: `partialFilterExpression` is better because `sparse` still collides on explicit `phone: null`!).

5. Sample data (`use users_db`):
*/
const sampleUniqueUsers = [
  { _id: "u1", email: "aarav@test.com", phone: "+9111111111" },
  { _id: "u2", email: "priya@test.com", phone: null },
  { _id: "u3", email: "rohan@test.com" }, // missing `phone`
];

/*
6. Query / code (mongosh + Node.js E11000 handler + Wrong vs Right optional unique index):

   // --- mongosh (fresh database setup) ---
   use users_db;

   // Unique index on required `email`
   db.users.createIndex({ email: 1 }, { unique: true });

   // WRONG WAY: Normal unique index on optional `phone` -> u3 fails because BOTH u2 and u3 index as `null`!
   // db.users.createIndex({ phone: 1 }, { unique: true });

   // RIGHT WAY: Partial unique index — enforces uniqueness ONLY when `phone` is an actual non-empty string!
   db.users.createIndex(
     { phone: 1 },
     { unique: true, partialFilterExpression: { phone: { $type: "string" } } }
   );

   db.users.insertMany([
     { _id: "u1", email: "aarav@test.com", phone: "+9111111111" },
     { _id: "u2", email: "priya@test.com", phone: null },
     { _id: "u3", email: "rohan@test.com" } // Succeeds!
   ]);

   // Duplicate email insert fails with E11000:
   // db.users.insertOne({ _id: "u4", email: "aarav@test.com" });

   // --- Node.js (`mongodb` driver / Mongoose) handling E11000 cleanly ---
   // async function registerUser(usersCol, user) {
   //   try {
   //     return await usersCol.insertOne({ ...user, email: user.email.trim().toLowerCase() });
   //   } catch (err) {
   //     if (err.code === 11000) {
   //       const duplicateField = Object.keys(err.keyPattern || {})[0] || "record";
   //       const error = new Error(`An account with this ${duplicateField} already exists.`);
   //       error.statusCode = 409;
   //       throw error;
   //     }
   //     throw err;
   //   }
   // }

7. Expected output:
   - `u1`, `u2`, `u3` all insert cleanly with the partial unique index on `phone`!
   - Inserting `{ email: "aarav@test.com" }` throws `MongoServerError: E11000 duplicate key error collection: users_db.users index: email_1 dup key: { email: "aarav@test.com" }` -> handler maps it to HTTP `409`.

8. How it works internally:
   - Before writing a document, WiredTiger inserts the key into the unique B-tree index; if the key already exists (including uncommitted in-progress unique key locks), it immediately rejects with `11000`.
   - Case-sensitivity: `"Aarav@test.com"` and `"aarav@test.com"` are **different** in a standard index—always lowercase/normalize emails OR use a case-insensitive collation `{ collation: { locale: "en", strength: 2 } }`.

9. Edge cases and gotchas:
   - **`createIndex({ email: 1 }, { unique: true })` on an existing dirty collection**: FAILS if duplicates already exist! You must deduplicate existing records first (see Question 40!).
   - **`sparse: true` vs `partialFilterExpression`**: `sparse: true` skips documents *missing* the field, BUT STILL indexes explicit `{ phone: null }`—so two docs with `phone: null` STILL throw `E11000`! Always prefer `partialFilterExpression`!
   - **Upsert race condition**: Two concurrent `updateOne({ email }, ..., { upsert: true })` requests can still trigger `E11000` on one—catch `11000` and retry the `updateOne` once (without failing)!

10. Performance notes:
    - Unique indexes also serve normal equality/range reads on that field, so don't create a second non-unique `{ email: 1 }` index.
    - SQL comparison: `ALTER TABLE users ADD CONSTRAINT uq_email UNIQUE (email);` (note: in SQL, multiple `NULL`s are allowed in `UNIQUE` columns by default, unlike MongoDB's default unique index!).

11. Common follow-up questions:
    - Q: Why did two users with `phone: null` fail even though I set `{ unique: true, sparse: true }`?
      A: `sparse` only ignores documents where `phone` is **missing**, NOT where `phone` is explicitly `null`. Use `partialFilterExpression: { phone: { $type: "string" } }` instead!
    - Q: How do you enforce case-insensitive uniqueness on `username`?
      A: Either store a normalized `usernameLower` field with `{ unique: true }` (simplest & fastest!) or create the unique index with `collation: { locale: "en", strength: 2 }` (note queries must also pass that collation to use the index!).
    - Q: Why does `mongoose` sometimes still complain about `E11000`?
      A: Because `unique: true` in Mongoose is a MongoDB index error (`err.code === 11000`), not a Mongoose `ValidationError`.

12. Mistakes to avoid:
    - Checking `await User.findOne({ email })` in JS instead of using a database unique index (fails under race conditions).
    - Using `sparse: true` when optional fields might be sent as `null`.

13. One-line answer:
    "Enforce uniqueness atomically with `{ unique: true }` indexes, catch error code `11000` (`err.keyPattern`) to return HTTP 409, and use `partialFilterExpression` for optional/soft-deleted fields so `null` or deleted records don't collide."
*/


// ============================================================================
// QUESTION 40: Find and remove duplicate documents using aggregation (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   The classic data-cleanup interview problem! You inherited a collection with duplicate
   emails/events and need to find duplicates, inspect them, delete all extras while keeping
   one canonical copy (e.g. oldest or newest), and then lock it down with a unique index.

3. What problem it solves:
   Cleaning corrupted production collections before creating `{ unique: true }` indexes
   or migrating legacy imports.

4. Explanation in simple English:
   - **Step 1 (Find duplicates via Aggregation)**:
     1) Optionally `$sort` first (e.g., `{ createdAt: -1 }` so index 0 is newest, or `{ _id: 1 }` so index 0 is oldest).
     2) `$group` by the duplicate key (`_id: "$email"`), collecting all matching `_id`s (`ids: { $push: "$_id" }`) and `count: { $sum: 1 }`.
     3) `$match: { count: { $gt: 1 } }` to keep ONLY groups that actually have duplicates!
   - **Step 2 (Remove duplicates safely)**:
     In Node.js (or `mongosh` cursor loop), for each duplicate group: keep `ids[0]` and collect `ids.slice(1)` into a `idsToDelete` array, then run `deleteMany({ _id: { $in: idsToDelete } })` (in batches if huge)!
   - **Step 3 (Prevent future duplicates)**:
     Run `db.collection.createIndex({ email: 1 }, { unique: true })`!

5. Sample data (`use cleanup_db`):
*/
const sampleDirtyContacts = [
  { _id: "c1", email: "a@test.com", createdAt: new Date("2026-04-01T10:00:00Z") },
  { _id: "c2", email: "a@test.com", createdAt: new Date("2026-04-02T10:00:00Z") }, // Duplicate!
  { _id: "c3", email: "b@test.com", createdAt: new Date("2026-04-01T12:00:00Z") },
  { _id: "c4", email: "a@test.com", createdAt: new Date("2026-04-03T10:00:00Z") }, // Duplicate!
];

/*
6. Query / code (mongosh + Node.js driver deduplication script):

   // --- mongosh (fresh database setup & cleanup) ---
   use cleanup_db;
   db.contacts.insertMany([
     { _id: "c1", email: "a@test.com", createdAt: ISODate("2026-04-01T10:00:00Z") },
     { _id: "c2", email: "a@test.com", createdAt: ISODate("2026-04-02T10:00:00Z") },
     { _id: "c3", email: "b@test.com", createdAt: ISODate("2026-04-01T12:00:00Z") },
     { _id: "c4", email: "a@test.com", createdAt: ISODate("2026-04-03T10:00:00Z") }
   ]);

   // Step 1: Find all duplicate emails (keeping newest `createdAt` first!)
   db.contacts.aggregate([
     { $sort: { createdAt: -1 } },
     { $group: { _id: "$email", keepId: { $first: "$_id" }, allIds: { $push: "$_id" }, count: { $sum: 1 } } },
     { $match: { count: { $gt: 1 } } }
   ]);

   // Step 2: Delete duplicates while keeping the newest (`keepId` = c4)
   const idsToDelete = [];
   db.contacts.aggregate([
     { $sort: { createdAt: -1 } },
     { $group: { _id: "$email", allIds: { $push: "$_id" }, count: { $sum: 1 } } },
     { $match: { count: { $gt: 1 } } }
   ]).forEach((dup) => {
     // Drop index 0 (newest), delete index 1..end!
     idsToDelete.push(...dup.allIds.slice(1));
   });
   if (idsToDelete.length > 0) {
     db.contacts.deleteMany({ _id: { $in: idsToDelete } });
   }

   // Step 3: Lock uniqueness so duplicates can never return!
   db.contacts.createIndex({ email: 1 }, { unique: true });

   // --- Node.js (`mongodb` driver) batch-safe deduplication ---
   // async function deduplicateByEmail(col) {
   //   const cursor = col.aggregate(
   //     [
   //       { $sort: { createdAt: -1 } },
   //       { $group: { _id: { $toLower: "$email" }, allIds: { $push: "$_id" }, count: { $sum: 1 } } },
   //       { $match: { count: { $gt: 1 } } },
   //     ],
   //     { allowDiskUse: true }
   //   );
   //   let batch = [];
   //   for await (const group of cursor) {
   //     batch.push(...group.allIds.slice(1));
   //     if (batch.length >= 1000) {
   //       await col.deleteMany({ _id: { $in: batch } });
   //       batch = [];
   //     }
   //   }
   //   if (batch.length > 0) await col.deleteMany({ _id: { $in: batch } });
   // }

7. Expected output:
   - Step 1 outputs: `[ { _id: "a@test.com", keepId: "c4", allIds: ["c4", "c2", "c1"], count: 3 } ]`.
   - Step 2 deletes `["c2", "c1"]` (`deletedCount: 2`), leaving `[ c3 ("b@test.com"), c4 ("a@test.com") ]`.
   - Step 3 succeeds in creating `{ email: 1 }, { unique: true }`!

8. How it works internally:
   - `$sort: { createdAt: -1 }` before `$group` orders each group's `$push` array so `$first` / index `0` is deterministic (newest doc).
   - Streaming with `for await` + batching 1,000 IDs per `deleteMany` prevents exceeding the 16 MB BSON query limit if millions of duplicates exist!

9. Edge cases and gotchas:
   - **16 MB `$group` array limit**: If one duplicate key (e.g., `email: null`) appears 2,000,000 times, `$push: "$_id"` in one `$group` doc can hit 16 MB! Filter `{ email: { $type: "string" } }` before `$group`, or sort + iterate cursor in Node.js comparing `prevEmail === doc.email` in O(1) memory!
   - **Case differences (`"A@test.com"` vs `"a@test.com"`)**: Group by `{ $toLower: "$email" }` if duplicates differ only by casing.
   - **Compound duplicates (same `userId` AND `courseId`)**: Group by `_id: { userId: "$userId", courseId: "$courseId" }`!

10. Performance notes:
    - Index `{ email: 1, createdAt: -1 }` before running cleanup if the collection is large, and pass `{ allowDiskUse: true }` to `aggregate`.
    - SQL comparison: `DELETE FROM contacts a USING contacts b WHERE a.id < b.id AND a.email = b.email;` (or `ROW_NUMBER() OVER (PARTITION BY email ORDER BY created_at DESC)`).

11. Common follow-up questions:
    - Q: How can you deduplicate 50 million documents WITHOUT blowing up `$group` memory or the 16 MB `$push` limit?
      A: Create an index `{ email: 1, createdAt: -1 }`, stream documents sorted by that index (`find().sort({ email: 1, createdAt: -1 })`), track `lastEmail` in Node.js, and collect `_id`s whenever `doc.email === lastEmail` to delete in batches of 1,000!
    - Q: Notice in older MongoDB (<5.0), `createIndex(..., { dropDups: true })` existed—does it still work?
      A: **No!** `dropDups` was deprecated and completely **removed** in MongoDB 3.0 because it deleted arbitrary data silently—always deduplicate explicitly with aggregation first!
    - Q: What if referenced orders point to the duplicate user `_id`s you're about to delete?
      A: Re-point foreign references (`orders.updateMany({ userId: { $in: dupIds } }, { $set: { userId: keepId } })`) inside a transaction BEFORE deleting the duplicate user docs!

12. Mistakes to avoid:
    - Trying to use removed `dropDups: true` option on `createIndex()`.
    - Collecting 500,000 `_id`s into a single `deleteMany({ _id: { $in: ids } })` (exceeds 16 MB BSON message size—batch in chunks of 1,000!).

13. One-line answer:
    "Sort by priority (`createdAt: -1`), `$group` by the duplicate key with `$push: '$_id'` and `$sum: 1`, `$match: { count: { $gt: 1 } }`, batch-delete `ids.slice(1)` keeping the canonical doc, then add a `{ unique: true }` index."
*/

if (require.main === module) {
  console.log("20-duplicates-and-uniqueness loaded:");
  const seen = new Set();
  const dupIds = [];
  for (const c of [...sampleDirtyContacts].sort((a, b) => b.createdAt - a.createdAt)) {
    if (seen.has(c.email)) dupIds.push(c._id);
    else seen.add(c.email);
  }
  console.log("Duplicates to remove (keeping newest):", dupIds);
}
