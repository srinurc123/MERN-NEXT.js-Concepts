/*
===============================================================================
  FILE: 02-create-and-read.js
  TOPICS: insertOne, insertMany, ordered Inserts, find, findOne, Projection, Sort, Limit, Skip
  QUESTIONS:
    3. insertOne and insertMany
    4. find, findOne, projection, sort, limit and skip
===============================================================================
*/

// ============================================================================
// QUESTION 3: insertOne and insertMany (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests basic write operations, return payloads (`acknowledged`, `insertedId`/`insertedIds`),
   and the critical `ordered: true` vs `ordered: false` behavior on batch errors.

3. What problem it solves:
   Creating single records (signup, new order) and efficiently bulk-inserting arrays
   of logs, imports, or seed data in a single network round-trip.

4. Explanation in simple English:
   - **`insertOne(doc)`**: inserts ONE document. If `_id` is omitted, MongoDB auto-generates an `ObjectId`.
     Returns `{ acknowledged: true, insertedId: ... }`.
   - **`insertMany([doc1, doc2, ...], options)`**: inserts an array of documents in ONE round-trip.
     Returns `{ acknowledged: true, insertedCount: N, insertedIds: { 0: ..., 1: ... } }`.
   - **`ordered` option**:
     - `ordered: true` (default): inserts in sequence and **stops immediately** on the first error (e.g., duplicate `_id`).
     - `ordered: false`: skips failing documents and continues inserting all valid remaining documents!

5. Sample data (`use store_db`):
*/
const sampleBooks = [
  { _id: "b1", title: "Clean Code", price: 40, inStock: true },
  { _id: "b2", title: "You Don't Know JS", price: 30, inStock: true },
  { _id: "b3", title: "Designing Data-Intensive Apps", price: 55, inStock: false },
];

/*
6. Query / code (mongosh + Node.js driver + Mongoose):

   // --- mongosh (fresh database setup) ---
   use store_db;

   // Single insert (auto-generates _id if omitted)
   db.books.insertOne({ _id: "b1", title: "Clean Code", price: 40, inStock: true });

   // Batch insert with `ordered: false` so one duplicate key doesn't abort valid rows
   db.books.insertMany(
     [
       { _id: "b1", title: "Duplicate ID Fails", price: 10, inStock: true }, // fails E11000
       { _id: "b2", title: "You Don't Know JS", price: 30, inStock: true },   // still inserted!
       { _id: "b3", title: "Designing Data-Intensive Apps", price: 55, inStock: false } // still inserted!
     ],
     { ordered: false }
   );

   // --- Node.js (`mongodb` driver) equivalent ---
   // const res1 = await db.collection("books").insertOne({ title: "Pragmatic Programmer", price: 45 });
   // console.log(res1.insertedId);
   //
   // try {
   //   await db.collection("books").insertMany(batchDocs, { ordered: false });
   // } catch (err) {
   //   if (err.code === 11000) console.log("Partial insert completed; duplicates skipped:", err.result.insertedCount);
   // }

   // --- Mongoose equivalent ---
   // const created = await Book.create({ title: "Clean Code", price: 40 });
   // const many = await Book.insertMany(batchDocs, { ordered: false }); // skips Mongoose middleware; fast!

7. Expected output:
   - `insertOne`: `{ acknowledged: true, insertedId: "b1" }`
   - `insertMany` (`ordered: false` with `b1` duplicate): throws `MongoBulkWriteError` (E11000 for `b1`),
     while `b2` and `b3` ARE successfully inserted into `db.books`!

8. How it works internally:
   - Single-document `insertOne` is **atomic** at the document level in WiredTiger.
   - `insertMany` packs documents into BSON batches (up to 100,000 ops or 48 MB max message size) in fewer network round-trips;
     with `ordered: false`, `mongod` may also parallelize writes across shards.

9. Edge cases and gotchas:
   - `insertMany([])` (empty array) throws `MongoInvalidArgumentError` in the Node.js driver—always guard `if (docs.length === 0) return;`.
   - Mongoose `Book.insertMany()` bypasses `pre("save")` hooks and getters/setters by default (though it runs schema validation unless `rawResult`/options override).
   - Legacy `db.collection.insert()` is deprecated—always use `insertOne` or `insertMany`.

10. Performance notes:
    - Calling `insertOne` 1,000 times in a `for` loop triggers 1,000 network round-trips; `insertMany` sends them in 1 batch (~10–50x faster).
    - SQL comparison: `INSERT INTO books (id, title, price) VALUES ('b1', 'Clean Code', 40), ('b2', ...);`

11. Common follow-up questions:
    - Q: What happens with `ordered: true` vs `ordered: false` if document #2 out of 5 fails?
      A: With `ordered: true`, doc #1 stays inserted, #2 fails, and #3–#5 are NOT attempted. With `ordered: false`, #1, #3, #4, and #5 are all inserted and #2's error is reported.
    - Q: Does `insertMany` roll back document #1 automatically if document #2 fails?
      A: **No!** Individual inserts in `insertMany` are NOT wrapped in a multi-document transaction unless you explicitly pass a `session` inside a transaction.
    - Q: What is the difference between `Book.create(docs)` and `Book.insertMany(docs)` in Mongoose?
      A: `Book.create([a, b])` runs N separate `save()` calls (triggering `save` middleware on each), while `Book.insertMany([a, b])` sends a single bulk insert without running `save` hooks.

12. Mistakes to avoid:
    - Assuming `insertMany` is all-or-nothing atomic without a transaction.
    - Calling `insertOne` inside an `await` loop for bulk imports instead of batching with `insertMany`.

13. One-line answer:
    "`insertOne` inserts a single document atomically, while `insertMany` batches multiple inserts in one round-trip—defaulting to `ordered: true` (stop on first error) or `ordered: false` (skip errors and insert the rest)."
*/


// ============================================================================
// QUESTION 4: find, findOne, projection, sort, limit and skip (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests cursor behavior (`find` returns a Cursor, `findOne` returns a single Document or `null`),
   projection rules (`1` vs `0` mixing restriction), and server-side stage execution order (`sort -> skip -> limit`).

3. What problem it solves:
   Fetching filtered records cleanly while returning ONLY needed fields (saving bandwidth
   and hiding sensitive fields like `passwordHash`) in sorted, paginated order.

4. Explanation in simple English:
   - **`find(filter, projection)`**: returns a **Cursor** (a lazy pointer to results). In `mongosh`, it auto-prints
     the first 20 docs; in Node.js, you call `.toArray()` to materialize results.
   - **`findOne(filter, projection)`**: returns the first matching **Document object** directly (or `null` if none).
   - **Projection**: `{ name: 1, price: 1, _id: 0 }` includes ONLY `name` and `price`. `{ password: 0 }` excludes ONLY `password`.
     **Rule**: You CANNOT mix inclusion (`1`) and exclusion (`0`) in the same projection—EXCEPT `_id: 0`!
   - **Chaining order**: Regardless of how you chain `.limit(2).sort({ price: -1 }).skip(1)`, MongoDB ALWAYS executes
     `sort` FIRST, then `skip`, then `limit`!

5. Sample data (`use store_db`):
*/
const sampleCatalog = [
  { _id: "p1", name: "Keyboard", category: "tech", price: 120, secretCost: 60 },
  { _id: "p2", name: "Mouse", category: "tech", price: 40, secretCost: 15 },
  { _id: "p3", name: "Monitor", category: "tech", price: 300, secretCost: 180 },
  { _id: "p4", name: "Desk Lamp", category: "home", price: 45, secretCost: 20 },
];

/*
6. Query / code (mongosh + Node.js driver + Mongoose + Wrong vs Right projection):

   // --- mongosh (fresh database setup) ---
   use store_db;
   db.catalog.insertMany([
     { _id: "p1", name: "Keyboard", category: "tech", price: 120, secretCost: 60 },
     { _id: "p2", name: "Mouse", category: "tech", price: 40, secretCost: 15 },
     { _id: "p3", name: "Monitor", category: "tech", price: 300, secretCost: 180 },
     { _id: "p4", name: "Desk Lamp", category: "home", price: 45, secretCost: 20 }
   ]);

   // WRONG WAY: Mixing inclusion (`name: 1`) and exclusion (`secretCost: 0`) throws an error!
   // db.catalog.find({ category: "tech" }, { name: 1, secretCost: 0 });

   // RIGHT WAY: Inclusion-only (with optional `_id: 0`), sorted by price desc, skip 1, limit 2
   db.catalog
     .find({ category: "tech" }, { name: 1, price: 1, _id: 0 })
     .sort({ price: -1 })
     .skip(1)
     .limit(2);

   // Find single document excluding internal field
   db.catalog.findOne({ _id: "p2" }, { secretCost: 0 });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const topTech = await db.collection("catalog")
   //   .find({ category: "tech" }, { projection: { name: 1, price: 1, _id: 0 } })
   //   .sort({ price: -1 })
   //   .skip(1)
   //   .limit(2)
   //   .toArray();
   //
   // const mouse = await db.collection("catalog").findOne({ _id: "p2" }, { projection: { secretCost: 0 } });

   // --- Mongoose equivalent ---
   // const topTech = await Catalog.find({ category: "tech" })
   //   .select("name price -_id")
   //   .sort({ price: -1 })
   //   .skip(1)
   //   .limit(2);

7. Expected output:
   - `find(...).sort({ price: -1 }).skip(1).limit(2)` (sorted tech items: Monitor 300, Keyboard 120, Mouse 40 -> skip 1 -> take 2):
     `[ { name: "Keyboard", price: 120 }, { name: "Mouse", price: 40 } ]`
   - `findOne({ _id: "p2" }, { secretCost: 0 })`:
     `{ _id: "p2", name: "Mouse", category: "tech", price: 40 }`

8. How it works internally:
   - `find()` creates a cursor that streams batches (default 101 docs or 1 MB in first batch, then 16 MB batches).
   - Without an index matching `{ category: 1, price: -1 }`, MongoDB performs an in-memory blocking `SORT` stage capped at **100 MB** RAM (throwing an error on huge sorts unless `.allowDiskUse(true)` or an index is provided!).
   - With `{ category: 1, price: -1 }` index, MongoDB reads already-sorted keys and stops after `skip + limit` entries!

9. Edge cases and gotchas:
   - **`_id` is ALWAYS included** by default unless you explicitly write `_id: 0`.
   - **`find()` never returns `null`**—it returns a Cursor (which yields `[]` with `.toArray()` when nothing matches); **`findOne()` returns `null`** when nothing matches!
   - **Non-deterministic `sort`**: Sorting by `{ category: 1 }` when multiple docs tie on `category` can return tied docs in shifting order across pages—always append `_id: 1` as a tie-breaker (`{ price: -1, _id: 1 }`)!

10. Performance notes:
    - Create a compound index `{ category: 1, price: -1, name: 1 }` -> supports filter, non-blocking sort, AND even a **covered query**!
    - SQL comparison: `SELECT name, price FROM catalog WHERE category = 'tech' ORDER BY price DESC LIMIT 2 OFFSET 1;`

11. Common follow-up questions:
    - Q: Why did `await db.collection("users").find()` in Node.js return a Cursor object instead of an array of users?
      A: Because `find()` returns a lazy `FindCursor` for streaming large result sets—you must call `.toArray()`, `.forEach()`, or `for await (const doc of cursor)`.
    - Q: Why can't you mix `1` and `0` in projections (except `_id: 0`)?
      A: An inclusion list implicitly excludes everything else, and an exclusion list implicitly includes everything else—both at once is ambiguous!
    - Q: What happens when `.sort()` exceeds 100 MB without an index?
      A: MongoDB throws `Sort exceeded memory limit` unless you create an index for the sort or pass `.allowDiskUse(true)`.

12. Mistakes to avoid:
    - Mixing `{ name: 1, secretCost: 0 }` in projection.
    - Forgetting `.toArray()` on `find()` in Node.js `mongodb` driver (or forgetting `{ projection: ... }` wrapper in driver vs direct 2nd arg in `mongosh`!).

13. One-line answer:
    "`find` returns a lazy cursor and `findOne` returns a single document or `null`; projections pick/hide fields (never mixing `1` and `0` except `_id: 0`), and chained modifiers always execute in `sort -> skip -> limit` order."
*/

if (require.main === module) {
  console.log("02-create-and-read loaded:");
  console.log(
    "Tech sorted desc skip 1 limit 2:",
    sampleCatalog
      .filter((p) => p.category === "tech")
      .sort((a, b) => b.price - a.price)
      .slice(1, 3)
      .map(({ name, price }) => ({ name, price }))
  );
}
