/*
===============================================================================
  FILE: 10-aggregation-advanced.js
  TOPICS: $lookup (Joins), $unwind, $facet, $bucket, $addFields, $count
  QUESTIONS:
   19. $lookup (joins) and $unwind
   20. $facet, $bucket, $addFields and $count
===============================================================================
*/

// ============================================================================
// QUESTION 19: $lookup (joins) and $unwind (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests how MongoDB performs SQL-style left outer joins across collections (`$lookup`),
   how `$unwind` flattens the resulting array (and drops docs unless `preserveNullAndEmptyArrays: true`!),
   and pipeline `$lookup` for filtered joins.

3. What problem it solves:
   Joining referenced orders with user profiles, populating comments with author details,
   or flattening embedded arrays for per-item analytics.

4. Explanation in simple English:
   - **`$lookup`**: performs a **Left Outer Join** from the current collection (`orders`) to another collection (`users`)
     in the same database. By default, matching documents are placed inside an **ARRAY** field (`as: "user"`),
     even when only 1 document matches!
   - **`$unwind: "$user"`**: flattens that 1-element array into a single object!
     **CRITICAL TRAP**: If an order has an empty array (`user: []`, e.g., user was deleted), plain `$unwind: "$user"`
     **DROPS the entire order** (turning a Left Join into an Inner Join)!
     Pass `{ path: "$user", preserveNullAndEmptyArrays: true }` to keep unmatched documents!

5. Sample data (`use join_db`):
*/
const sampleJoinUsers = [
  { _id: "u1", name: "Aarav", tier: "gold" },
  { _id: "u2", name: "Priya", tier: "silver" },
];
const sampleJoinOrders = [
  { _id: "o1", userId: "u1", amount: 500 },
  { _id: "o2", userId: "u999", amount: 120 }, // User missing/deleted!
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right `$unwind`):

   // --- mongosh (fresh database setup) ---
   use join_db;
   db.users.insertMany([
     { _id: "u1", name: "Aarav", tier: "gold" },
     { _id: "u2", name: "Priya", tier: "silver" }
   ]);
   db.orders.insertMany([
     { _id: "o1", userId: "u1", amount: 500 },
     { _id: "o2", userId: "u999", amount: 120 }
   ]);

   // WRONG WAY: Plain `$unwind: "$user"` silently drops order `o2` because `user` is `[]`!
   db.orders.aggregate([
     { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
     { $unwind: "$user" }
   ]);

   // RIGHT WAY 1: Keep unmatched orders via `preserveNullAndEmptyArrays: true`
   db.orders.aggregate([
     { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
     { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }
   ]);

   // RIGHT WAY 2: Pipeline `$lookup` (filter/project INSIDE the join to reduce data!)
   db.users.aggregate([
     {
       $lookup: {
         from: "orders",
         let: { uid: "$_id" },
         pipeline: [
           { $match: { $expr: { $eq: ["$userId", "$$uid"] }, amount: { $gte: 200 } } },
           { $project: { _id: 1, amount: 1 } }
         ],
         as: "bigOrders"
       }
     }
   ]);

   // --- Node.js (`mongodb` driver) equivalent ---
   // const enriched = await db.collection("orders").aggregate([
   //   { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
   //   { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } }
   // ]).toArray();

7. Expected output:
   - WRONG query: returns ONLY `[ { _id: "o1", userId: "u1", amount: 500, user: { _id: "u1", name: "Aarav", tier: "gold" } } ]` (`o2` vanished!).
   - RIGHT query 1: returns BOTH `o1` (with `user` object) AND `o2` (`{ _id: "o2", userId: "u999", amount: 120 }`, `user` omitted/null).
   - RIGHT query 2: returns `u1` with `bigOrders: [{ _id: "o1", amount: 500 }]`, and `u2` with `bigOrders: []`.

8. How it works internally:
   - For each input doc, `$lookup` runs an equality query on `from` collection's `foreignField`—if `foreignField` is **indexed** (`users._id` or `orders.userId`), each lookup is a fast O(log n) `IXSCAN`; without an index, `$lookup` triggers a `COLLSCAN` on the foreign collection per input doc (O(N * M))!
   - MongoDB 5.0+ supports `$lookup` on sharded collections (though cross-shard lookups are slower than unsharded/local ones).

9. Edge cases and gotchas:
   - **Type mismatch (`ObjectId` vs `String`)**: If `orders.userId` is stored as a String `"65f..."` while `users._id` is an `ObjectId("65f...")`, `$lookup` returns `[]`! Fix types or convert with `$toObjectId` in `$addFields` first.
   - **16 MB limit on `as` array**: If a user has 100,000 orders and you `$lookup` all of them into `as: "allOrders"`, the joined document exceeds 16 MB and crashes! Filter/limit inside pipeline `$lookup` or reverse the query direction (`orders -> users`).
   - `$lookup` cannot join across **different databases** (`from` must be in the same DB).

10. Performance notes:
    - Always index `foreignField` (e.g., `db.orders.createIndex({ userId: 1 })`) and filter with `$match` + `$limit` BEFORE `$lookup`.
    - For 1-to-1 lookups, `$first: "$user"` inside `$addFields` (`$set: { user: { $first: "$user" } }`) is often cleaner and faster than `$unwind`!
    - SQL comparison: `SELECT o.*, u.* FROM orders o LEFT JOIN users u ON o.user_id = u.id;`

11. Common follow-up questions:
    - Q: Why use `$set: { user: { $arrayElemAt: ["$user", 0] } }` (or `$first: "$user"`) instead of `$unwind` after `$lookup`?
      A: For 1-to-1 joins, `$first` directly extracts the first element (or `null`/omitted if empty) without changing document cardinality or dropping unmatched docs!
    - Q: What if `localField` is an array of IDs (e.g., `tagIds: ["t1", "t2"]`)?
      A: `$lookup` natively matches every ID in `localField` against `foreignField` without needing to `$unwind` `tagIds` first!
    - Q: Why is `$lookup` on every request an anti-pattern in MongoDB?
      A: Frequent multi-collection joins defeat MongoDB's data locality—consider embedding or the Extended Reference Pattern instead.

12. Mistakes to avoid:
    - Using `$unwind: "$user"` without `preserveNullAndEmptyArrays: true`, accidentally dropping records with missing references.
    - Forgetting an index on `foreignField`, turning `$lookup` into an O(N * M) nested collection scan.

13. One-line answer:
    "`$lookup` performs a left outer join placing matches into an array field, and `$unwind` flattens arrays into individual docs—always pass `preserveNullAndEmptyArrays: true` to avoid dropping unmatched docs and index `foreignField`."
*/


// ============================================================================
// QUESTION 20: $facet, $bucket, $addFields and $count (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests advanced reporting & pagination patterns: computing paginated items + total count
   in ONE database trip (`$facet`), building histogram ranges (`$bucket`), and non-destructive
   field additions (`$addFields`).

3. What problem it solves:
   - **`$facet`**: Search UI needing BOTH page 1 results AND total count + category counts in ONE query!
   - **`$bucket`**: Price-range histograms (`$0-$50`, `$50-$200`, `$200+`) for e-commerce sidebar filters.
   - **`$addFields` (alias `$set`)**: Adding computed fields (`discountedPrice`) without dropping all existing fields like `$project` does!
   - **`$count`**: Returning total matched document count as `{ total: N }`.

4. Explanation in simple English:
   - **`$addFields`**: keeps every existing field on the document and adds/overwrites only specified fields.
   - **`$count: "total"`**: counts remaining documents at that pipeline stage and outputs `[{ total: N }]` (or `[]` if 0!).
   - **`$bucket`**: groups numeric values into custom range `[lower, upper)` boundaries (with `default` bucket for out-of-range values).
   - **`$facet`**: splits the pipeline stream into multiple **parallel sub-pipelines** in one query (e.g., `items: [$skip, $limit]` + `meta: [$count]`), returning a single document `{ items: [...], meta: [...] }`.

5. Sample data (`use catalog_db`):
*/
const sampleGadgets = [
  { _id: "g1", name: "Cable", price: 15, stock: 10 },
  { _id: "g2", name: "Mouse", price: 45, stock: 5 },
  { _id: "g3", name: "Keyboard", price: 120, stock: 3 },
  { _id: "g4", name: "Monitor", price: 350, stock: 2 },
  { _id: "g5", name: "Laptop", price: 1200, stock: 1 },
];

/*
6. Query / code (mongosh + Node.js driver):

   // --- mongosh (fresh database setup) ---
   use catalog_db;
   db.gadgets.insertMany([
     { _id: "g1", name: "Cable", price: 15, stock: 10 },
     { _id: "g2", name: "Mouse", price: 45, stock: 5 },
     { _id: "g3", name: "Keyboard", price: 120, stock: 3 },
     { _id: "g4", name: "Monitor", price: 350, stock: 2 },
     { _id: "g5", name: "Laptop", price: 1200, stock: 1 }
   ]);

   // 1. $addFields + $facet: Paginated list + total count + price buckets in ONE query!
   db.gadgets.aggregate([
     { $match: { stock: { $gt: 0 } } },
     { $addFields: { inventoryValue: { $multiply: ["$price", "$stock"] } } },
     {
       $facet: {
         pageData: [
           { $sort: { price: 1, _id: 1 } },
           { $skip: 0 },
           { $limit: 2 }
         ],
         totalCount: [
           { $count: "count" }
         ],
         priceBuckets: [
           {
             $bucket: {
               groupBy: "$price",
               boundaries: [0, 50, 500], // [0, 50), [50, 500)
               default: "500+",
               output: { count: { $sum: 1 }, items: { $push: "$name" } }
             }
           }
         ]
       }
     }
   ]);

   // --- Node.js (`mongodb` driver) clean unwrapping ---
   // const [result] = await db.collection("gadgets").aggregate([...]).toArray();
   // const items = result?.pageData ?? [];
   // const total = result?.totalCount[0]?.count ?? 0; // Guard empty array when 0 docs matched!

7. Expected output:
   [
     {
       pageData: [
         { _id: "g1", name: "Cable", price: 15, stock: 10, inventoryValue: 150 },
         { _id: "g2", name: "Mouse", price: 45, stock: 5, inventoryValue: 225 }
       ],
       totalCount: [ { count: 5 } ],
       priceBuckets: [
         { _id: 0, count: 2, items: ["Cable", "Mouse"] },
         { _id: 50, count: 2, items: ["Keyboard", "Monitor"] },
         { _id: "500+", count: 1, items: ["Laptop"] }
       ]
     }
   ]

8. How it works internally:
   - `$facet` feeds the incoming stream into each named sub-pipeline **in memory** and combines all sub-pipeline results into **one single 16 MB-capped document**.
   - **Important index caveat**: Stages *inside* `$facet` (like `$sort` inside `pageData`) **CANNOT use indexes**—only `$match` / `$sort` placed *before* `$facet` can use collection indexes!

9. Edge cases and gotchas:
   - **`$count` returns `[]` (NOT `[{ count: 0 }]`) when 0 documents match**! Always read `result.totalCount[0]?.count ?? 0` safely!
   - **`$facet` 16 MB output limit**: If `pageData` + other facets collectively exceed 16 MB (or sub-pipelines need huge sorts), `$facet` fails—for very large paginated collections, running two separate indexed queries (`find().limit()` + `countDocuments()`) is faster because both use indexes!
   - **`$bucket` boundaries**: must be strictly ascending, and any value `< boundaries[0]` or `>= boundaries[last]` goes into `default` (without `default`, out-of-bounds docs throw an error!).

10. Performance notes:
    - Always put `$match` BEFORE `$facet` so fewer documents enter `$facet`.
    - For huge collections, two parallel indexed queries (`Promise.all([col.find(q).sort().skip().limit().toArray(), col.countDocuments(q)])`) often outperform `$facet` because `$sort` inside `$facet` cannot use an index!
    - SQL comparison: `COUNT(*) OVER()` window function (for total count + page rows) and `CASE WHEN price < 50 THEN ... END` (for buckets).

11. Common follow-up questions:
    - Q: What is `$bucketAuto` vs `$bucket`?
      A: `$bucket` uses explicit boundaries you specify (`[0, 50, 500]`); `$bucketAuto: { groupBy: "$price", buckets: 4 }` automatically chooses boundaries to distribute documents evenly across `4` buckets!
    - Q: Why can `$facet` become slower than two separate queries on 10 million documents?
      A: Because `$facet` prevents sub-pipelines inside it from using B-tree indexes for `$sort` + `$limit` top-k optimization!
    - Q: How does `$addFields` compare to `$set` in aggregation?
      A: `$set` is an exact alias for `$addFields` added in MongoDB 4.2—both keep all existing fields and add/overwrite specified ones.

12. Mistakes to avoid:
    - Accessing `result.totalCount[0].count` without `?.count ?? 0` (crashes with `TypeError` when `$match` matches 0 documents!).
    - Omitting `default` in `$bucket` when unexpected outliers (e.g., negative or huge prices) exist.

13. One-line answer:
    "`$addFields` appends computed fields non-destructively, `$count` counts documents, `$bucket` groups numeric ranges into histogram buckets, and `$facet` runs multiple sub-pipelines in one query (best paired with `$match` before `$facet`)."
*/

if (require.main === module) {
  console.log("10-aggregation-advanced loaded:");
  console.log("Total gadgets:", sampleGadgets.length);
  console.log(
    "Unmatched orders preserved:",
    sampleJoinOrders.map((o) => ({
      ...o,
      user: sampleJoinUsers.find((u) => u._id === o.userId) || null,
    }))
  );
}
