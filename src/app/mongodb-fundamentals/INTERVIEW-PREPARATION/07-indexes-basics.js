/*
===============================================================================
  FILE: 07-indexes-basics.js
  TOPICS: B-Tree Indexes, Index Types (Single, Compound, Multikey, Text, TTL, Unique), ESR Rule
  QUESTIONS:
   13. What indexes are, how they speed up queries, and the types (single, compound, multikey, text, TTL, unique)
   14. Compound indexes and the ESR rule (Equality, Sort, Range)
===============================================================================
*/

// ============================================================================
// QUESTION 13: What indexes are, how they speed up queries, and the types (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of how B-Tree indexes prevent slow full-collection scans,
   the write/RAM trade-off of over-indexing, and choosing the right index type per feature.

3. What problem it solves:
   Turns O(n) scans over millions of documents into O(log n) lookups, enforces uniqueness,
   auto-expires old sessions/OTPs (TTL), and indexes arrays (Multikey) or text keywords.

4. Explanation in simple English:
   - An **Index** is a sorted B-Tree lookup structure storing a field's value plus a pointer
     to the full document—just like the index at the back of a textbook!
   - **Trade-off**: Speeds up reads dramatically, BUT slows down writes (`insert`, `update`, `delete`)
     because every index must be updated too, and indexes consume RAM!
   - **6 Essential Index Types**:
     1) **Single-field**: `{ email: 1 }` (1 = ascending, -1 = descending).
     2) **Compound**: `{ status: 1, createdAt: -1 }` (order of fields matters! Leftmost-prefix rule).
     3) **Multikey**: automatically created when indexing an **array** field (`{ tags: 1 }`).
     4) **Text**: `{ title: "text", body: "text" }` for stemmed word search (`$text: { $search: "..." }`).
     5) **TTL (Time-To-Live)**: `{ expiresAt: 1 }, { expireAfterSeconds: 0 }` — auto-deletes expired docs!
     6) **Unique**: `{ email: 1 }, { unique: true }` — rejects duplicate values (`E11000`).

5. Sample data (`use index_db`):
*/
const sampleSessions = [
  { _id: "s1", userId: "u1", tags: ["web", "mobile"], createdAt: new Date("2026-04-01T10:00:00Z"), expiresAt: new Date("2026-04-01T11:00:00Z") },
  { _id: "s2", userId: "u2", tags: ["api"], createdAt: new Date("2026-04-01T10:05:00Z"), expiresAt: new Date("2026-04-01T12:00:00Z") },
  { _id: "s3", userId: "u1", tags: ["web", "cli"], createdAt: new Date("2026-04-01T10:10:00Z"), expiresAt: new Date("2026-04-01T13:00:00Z") },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use index_db;
   db.sessions.insertMany([
     { _id: "s1", userId: "u1", tags: ["web", "mobile"], createdAt: ISODate("2026-04-01T10:00:00Z"), expiresAt: ISODate("2026-04-01T11:00:00Z") },
     { _id: "s2", userId: "u2", tags: ["api"], createdAt: ISODate("2026-04-01T10:05:00Z"), expiresAt: ISODate("2026-04-01T12:00:00Z") },
     { _id: "s3", userId: "u1", tags: ["web", "cli"], createdAt: ISODate("2026-04-01T10:10:00Z"), expiresAt: ISODate("2026-04-01T13:00:00Z") }
   ]);

   // 1. Single-field index + Unique index on users.email
   db.sessions.createIndex({ userId: 1 });
   db.users.createIndex({ email: 1 }, { unique: true });

   // 2. Compound index
   db.sessions.createIndex({ userId: 1, createdAt: -1 });

   // 3. Multikey index (automatic when `tags` is an array!)
   db.sessions.createIndex({ tags: 1 });

   // 4. TTL index (auto-deletes document at exact `expiresAt` Date)
   db.sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

   // 5. Text index (only ONE text index allowed per collection!)
   db.articles.createIndex({ title: "text", body: "text" });

   // Inspect all indexes & drop unused ones
   db.sessions.getIndexes();
   // WRONG WAY: Creating 15 indexes "just in case" slows writes and bloats WiredTiger RAM!
   // RIGHT WAY: Drop unused single-field `{ userId: 1 }` when compound `{ userId: 1, createdAt: -1 }` already covers `{ userId: 1 }`!
   db.sessions.dropIndex({ userId: 1 });

   // --- Node.js (`mongodb` driver) equivalent ---
   // await db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

7. Expected output:
   - `db.sessions.getIndexes()` lists `_id_` (always auto-created), `userId_1_createdAt_-1`, `tags_1`, and `expiresAt_1` (with `expireAfterSeconds: 0`).
   - Query `db.sessions.find({ tags: "web" })` uses `IXSCAN` on `tags_1`.

8. How it works internally:
   - MongoDB uses **B-Tree** indexes (not hash by default, except hashed shard keys) so both equality (`=`) and range (`>`, `<`, `sort`) queries work efficiently in O(log n).
   - **TTL background thread** wakes up once every **60 seconds** to delete expired documents (so deletion isn't sub-second exact!).

9. Edge cases and gotchas:
   - **TTL index field MUST be a BSON `Date` (or array of Dates)**—storing a timestamp number or ISO string means the document will NEVER expire!
   - **TTL cannot be a compound index**—must be single-field only.
   - **Only 1 Text index** per collection.
   - **Multikey parallel array restriction**: cannot create `{ arrA: 1, arrB: 1 }` if any doc has arrays for both fields.

10. Performance notes:
    - Keep the **working set of active indexes inside RAM**; once indexes spill to disk, read latency spikes sharply!
    - SQL comparison: `CREATE INDEX idx_user_created ON sessions (user_id ASC, created_at DESC);`

11. Common follow-up questions:
    - Q: Why does adding too many indexes hurt performance?
      A: Every insert/update/delete must update all affected B-trees, increasing write latency, CPU, disk I/O, and WiredTiger RAM usage.
    - Q: What is the **Leftmost-Prefix Rule** for `{ a: 1, b: 1, c: 1 }`?
      A: That one index supports queries on `{ a }`, `{ a, b }`, and `{ a, b, c }`—you don't need separate indexes for `{ a }` or `{ a, b }`! (It does NOT help `{ b }` or `{ c }` alone.)
    - Q: How do you find unused indexes in production?
      A: Run `db.collection.aggregate([{ $indexStats: {} }])` to inspect `accesses.ops` counts before dropping!

12. Mistakes to avoid:
    - Storing `expiresAt` as a string or epoch number on a TTL index (TTL silently ignores non-Date values!).
    - Keeping redundant `{ userId: 1 }` alongside `{ userId: 1, createdAt: -1 }`.

13. One-line answer:
    "Indexes are B-Tree structures that speed up reads from O(n) to O(log n) at the cost of write overhead and RAM, supporting single-field, compound, multikey (arrays), unique, text, and Date-based TTL expiration."
*/


// ============================================================================
// QUESTION 14: Compound indexes and the ESR rule (Equality, Sort, Range) (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   The #1 MongoDB indexing interview question! Tests whether you know how to order
   fields inside a compound index so MongoDB filters AND sorts efficiently without
   wasting memory on an in-memory `SORT` stage.

3. What problem it solves:
   Prevents slow `SORT` stages (which hit MongoDB's 100 MB sort memory cap) and avoids
   scanning thousands of irrelevant index keys before matching equality conditions.

4. Explanation in simple English:
   When designing a compound index for a query that filters AND sorts, order index fields by **ESR**:
   1) **E — Equality** fields FIRST (`status: "paid"`, `userId: "u1"`). Exact matches narrow down immediately to a tiny contiguous slice of the B-tree!
   2) **S — Sort** fields SECOND (`createdAt: -1`). Inside that equality slice, keys are ALREADY pre-sorted in index order—eliminating the blocking `SORT` stage!
   3) **R — Range** fields LAST (`total: { $gte: 50 }`, `$gt`, `$lt`, `$ne`, `$in` with many values). Why last? Because a Range scan splits into multiple non-contiguous ranges, breaking sort order for any field placed after it!

5. Sample data (`use orders_db`):
*/
const sampleOrdersEsr = [
  { _id: "o1", status: "paid", total: 120, createdAt: new Date("2026-04-01T10:00:00Z") },
  { _id: "o2", status: "paid", total: 350, createdAt: new Date("2026-04-03T10:00:00Z") },
  { _id: "o3", status: "paid", total: 40, createdAt: new Date("2026-04-04T10:00:00Z") },
  { _id: "o4", status: "pending", total: 500, createdAt: new Date("2026-04-05T10:00:00Z") },
];

/*
6. Query / code (mongosh + Wrong vs Right ESR order + Explain check):

   // --- mongosh (fresh database setup) ---
   use orders_db;
   db.orders.insertMany([
     { _id: "o1", status: "paid", total: 120, createdAt: ISODate("2026-04-01T10:00:00Z") },
     { _id: "o2", status: "paid", total: 350, createdAt: ISODate("2026-04-03T10:00:00Z") },
     { _id: "o3", status: "paid", total: 40, createdAt: ISODate("2026-04-04T10:00:00Z") },
     { _id: "o4", status: "pending", total: 500, createdAt: ISODate("2026-04-05T10:00:00Z") }
   ]);

   // Target Query:
   // Equality: status === "paid"
   // Range:    total >= 100
   // Sort:     createdAt DESC

   // WRONG WAY (Range before Sort -> `{ status: 1, total: 1, createdAt: -1 }`):
   // Index finds `status="paid" AND total >= 100`, THEN forces an expensive blocking in-memory `SORT` on `createdAt`!
   db.orders.createIndex({ status: 1, total: 1, createdAt: -1 });

   // RIGHT WAY (ESR Rule -> Equality: `status`, Sort: `createdAt`, Range: `total`):
   db.orders.createIndex({ status: 1, createdAt: -1, total: 1 });

   // Verify with explain("executionStats"): look for `IXSCAN` with NO `SORT` stage!
   db.orders
     .find({ status: "paid", total: { $gte: 100 } })
     .sort({ createdAt: -1 })
     .limit(10)
     .explain("executionStats");

   // --- Node.js (`mongodb` driver) equivalent ---
   // await db.collection("orders").createIndex({ status: 1, createdAt: -1, total: 1 });
   // const recentBigPaid = await db.collection("orders")
   //   .find({ status: "paid", total: { $gte: 100 } })
   //   .sort({ createdAt: -1 })
   //   .limit(10)
   //   .toArray();

7. Expected output:
   Query returns `[ o2, o1 ]` (`o2` created Apr 3 with total 350, then `o1` created Apr 1 with total 120; `o3` excluded because total 40 < 100; `o4` excluded because pending).
   With ESR index `{ status: 1, createdAt: -1, total: 1 }`: `winningPlan` is `LIMIT -> FETCH -> IXSCAN` with **zero `SORT` stage**!

8. How it works internally:
   - In `{ status: 1, createdAt: -1, total: 1 }`:
     1) MongoDB jumps directly to `status = "paid"`.
     2) Walks `createdAt` in descending order already stored in the B-Tree!
     3) Checks `total >= 100` on each index key (without even fetching non-matching docs from disk!).
     4) Stops early as soon as `.limit(10)` matches are found!

9. Edge cases and gotchas:
   - **Sort direction reversal**: Index `{ a: 1, b: -1 }` supports `sort({ a: 1, b: -1 })` AND exact inverse `sort({ a: -1, b: 1 })` (backward scan), NOT `sort({ a: 1, b: 1 })`!
   - **When `$in` acts like Range vs Equality**: `$in` with 1–2 values (`{ status: { $in: ["paid", "shipped"] } }`) behaves near-equality, EXCEPT sorting across multiple `$in` values requires merging or an in-memory `SORT` unless `$in` has only 1 element!
   - **High-selectivity Range exception**: If `total >= 100` matches only 2 documents out of 10 million while `status = "paid"` matches 9 million, putting the ultra-selective Range BEFORE Sort (`E -> R -> S`) can sometimes beat ESR—always test with `.explain("executionStats")`!

10. Performance notes:
    - Check `totalKeysExamined` vs `nReturned` in `explain("executionStats")`; ESR eliminates the 100 MB sort cap and lets `.limit(10)` short-circuit early.
    - SQL comparison: `CREATE INDEX idx_orders_esr ON orders (status, created_at DESC, total);`

11. Common follow-up questions:
    - Q: Why does putting a Range field BEFORE a Sort field break the index sort?
      A: Because a range like `total >= 100` matches keys with `total=100, 101, 200...`; within each `total` bucket `createdAt` is sorted, but across different `total` values `createdAt` is scrambled—forcing a separate `SORT` stage!
    - Q: Can `{ a: 1, b: -1 }` serve `.sort({ a: -1, b: 1 })`?
      A: Yes! Reading a B-Tree index backward reverses EVERY field's direction simultaneously (`(1, -1)` reversed is `(-1, 1)`).
    - Q: How does `$in` interact with sorting in ESR?
      A: A single-value `$in` acts as Equality, while a multi-value `$in` cannot preserve a post-`$in` sort order without extra merge/sort steps.

12. Mistakes to avoid:
    - Ordering index fields as `Equality -> Range -> Sort` (the #1 cause of unexpected `SORT` stages in MongoDB).
    - Creating `{ status: 1, createdAt: 1 }` and sorting by `{ status: 1, createdAt: -1 }` (direction mismatch breaks reverse index scan!).

13. One-line answer:
    "Follow the ESR rule for compound indexes—place **Equality** fields first, **Sort** fields second, and **Range** fields last—so MongoDB narrows down immediately, reads results pre-sorted without an in-memory `SORT`, and filters ranges on the index."
*/

if (require.main === module) {
  console.log("07-indexes-basics loaded:");
  console.log(
    "ESR query output:",
    sampleOrdersEsr
      .filter((o) => o.status === "paid" && o.total >= 100)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((o) => o._id)
  );
}
