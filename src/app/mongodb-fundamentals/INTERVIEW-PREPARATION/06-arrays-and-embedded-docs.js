/*
===============================================================================
  FILE: 06-arrays-and-embedded-docs.js
  TOPICS: Querying Arrays ($all, $elemMatch, $size), Dot Notation on Embedded Documents
  QUESTIONS:
   11. Querying arrays ($all, $elemMatch, $size)
   12. Querying embedded documents with dot notation
===============================================================================
*/

// ============================================================================
// QUESTION 11: Querying arrays ($all, $elemMatch, $size) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests one of MongoDB's trickiest pitfalls: why `{ "scores": { $gt: 80, $lt: 90 } }`
   on an array matches DIFFERENT elements (`[50, 95]` matches!) vs why `$elemMatch`
   is required so a SINGLE array element satisfies both conditions!

3. What problem it solves:
   Filtering multi-tag items (`$all`), matching line items in an order (`$elemMatch`),
   and checking exact array lengths (`$size`).

4. Explanation in simple English:
   - **`{ tags: "js" }`**: matches any document whose `tags` array contains `"js"`.
   - **`$all: ["js", "mongo"]`**: matches documents whose array contains **ALL** specified values (in any order).
   - **`$elemMatch: { ... }`**: requires at least **ONE single array element** to satisfy ALL conditions together!
     - Without `$elemMatch`, `{ "items.qty": { $gte: 2 }, "items.price": { $lte: 500 } }` matches an order where
       Item A has `qty: 2, price: 9000` and Item B has `qty: 1, price: 100`!
   - **`$size: N`**: matches arrays with exact length `N` (cannot take ranges like `$size: { $gt: 2 }`!).

5. Sample data (`use shop_db`):
*/
const sampleOrders = [
  {
    _id: "o1",
    tags: ["express", "gift", "tech"],
    items: [
      { sku: "LAPTOP", qty: 2, price: 1200 },
      { sku: "CABLE", qty: 1, price: 15 },
    ],
  },
  {
    _id: "o2",
    tags: ["tech", "express"],
    items: [
      { sku: "MOUSE", qty: 3, price: 25 },
    ],
  },
  {
    _id: "o3",
    tags: ["gift"],
    items: [],
  },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right `$elemMatch`):

   // --- mongosh (fresh database setup) ---
   use shop_db;
   db.orders.insertMany([
     { _id: "o1", tags: ["express", "gift", "tech"], items: [{ sku: "LAPTOP", qty: 2, price: 1200 }, { sku: "CABLE", qty: 1, price: 15 }] },
     { _id: "o2", tags: ["tech", "express"], items: [{ sku: "MOUSE", qty: 3, price: 25 }] },
     { _id: "o3", tags: ["gift"], items: [] }
   ]);

   // 1. `$all` (contains both "tech" and "express", regardless of order or extra tags)
   db.orders.find({ tags: { $all: ["tech", "express"] } });

   // 2. WRONG WAY: Matches `o1` falsely! (LAPTOP has qty >= 2 and CABLE has price <= 100!)
   db.orders.find({ "items.qty": { $gte: 2 }, "items.price": { $lte: 100 } });

   // RIGHT WAY: `$elemMatch` ensures ONE single item has BOTH qty >= 2 AND price <= 100
   db.orders.find({ items: { $elemMatch: { qty: { $gte: 2 }, price: { $lte: 100 } } } });

   // 3. `$size`: exact array length (e.g., orders with exactly 2 tags)
   db.orders.find({ tags: { $size: 2 } });

   // 4. Range on array length (since `$size` only accepts exact integers): use `$expr` + `$size` or dot index `items.1` exists!
   db.orders.find({ $expr: { $gte: [{ $size: "$tags" }, 2] } });
   db.orders.find({ "tags.1": { $exists: true } }); // Index-friendly trick for length >= 2!

   // --- Node.js (`mongodb` driver) equivalent ---
   // const bulkCheapOrders = await db.collection("orders")
   //   .find({ items: { $elemMatch: { qty: { $gte: 2 }, price: { $lte: 100 } } } })
   //   .toArray();

7. Expected output:
   - `$all: ["tech", "express"]`: `[ o1, o2 ]`
   - WRONG query without `$elemMatch`: `[ o1, o2 ]` (`o1` is a false positive!)
   - RIGHT `$elemMatch` query: `[ o2 ]` (ONLY `MOUSE` has `qty: 3 >= 2` AND `price: 25 <= 100`!)
   - `tags: { $size: 2 }`: `[ o2 ]`
   - `"tags.1": { $exists: true }`: `[ o1, o2 ]`

8. How it works internally:
   - Indexing an array field (`db.orders.createIndex({ tags: 1 })`) creates a **Multikey Index**—MongoDB inserts one index entry for EVERY element in the array (`"express"`, `"gift"`, `"tech"` all point to `o1`).
   - `$size` CANNOT use standard multikey indexes directly (it must scan matched docs), so storing a separate `itemCount` field or using `"tags.1": { $exists: true }` is faster on huge collections.

9. Edge cases and gotchas:
   - **`{ tags: ["tech", "express"] }`** (exact array equality!) matches ONLY arrays with those exact 2 elements in that exact order—use `$all` when order/extras shouldn't matter!
   - **`$size` inside `$expr` crashes if `tags` is missing or `null`** unless wrapped in `{ $isArray: "$tags" }` or `{ $ifNull: ["$tags", []] }`!
   - **Cannot index two parallel arrays in one compound index**: MongoDB forbids creating `{ tags: 1, items: 1 }` if both fields are arrays (prevents Cartesian explosion of index keys!).

10. Performance notes:
    - Index `db.orders.createIndex({ "items.sku": 1, "items.qty": 1 })` to speed up `$elemMatch` queries on embedded object arrays.
    - SQL comparison: `SELECT DISTINCT o.* FROM orders o JOIN order_items i ON o.id = i.order_id WHERE i.qty >= 2 AND i.price <= 100;`

11. Common follow-up questions:
    - Q: Why did `{ "items.qty": { $gte: 2 }, "items.price": { $lte: 100 } }` match `o1` when no single item in `o1` satisfied both?
      A: For arrays, MongoDB checks each predicate independently across the whole array unless wrapped in `$elemMatch`.
    - Q: How do you query if an array has length `>= 3` efficiently?
      A: Maintain a `tagsCount` integer field (indexed!) or check `{ "tags.2": { $exists: true } }` (checks index 2 exists).
    - Q: What happens if you try to create a compound index `{ tags: 1, categories: 1 }` where a document has arrays for both?
      A: MongoDB throws `cannot index parallel arrays`!

12. Mistakes to avoid:
    - Forgetting `$elemMatch` when multiple criteria must hold on the **same** array element.
    - Writing `{ tags: { $size: { $gt: 2 } } }` (`$size` only accepts an exact number, never range operators!).

13. One-line answer:
    "Use `$all` to match arrays containing all listed elements regardless of order, `$elemMatch` when one single element must satisfy multiple criteria simultaneously, and `$size` for exact array lengths (or a stored count / dot-index check for ranges)."
*/


// ============================================================================
// QUESTION 12: Querying embedded documents with dot notation (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests the difference between exact subdocument matching (`{ address: { city: "Pune" } }`)
   and dot-notation field matching (`{ "address.city": "Pune" }`), plus querying by array index (`"items.0.sku"`).

3. What problem it solves:
   Querying nested objects (`user.address.city`, `settings.notifications.email`) safely
   without breaking when new sibling subfields are added later.

4. Explanation in simple English:
   - **Exact subdocument match (`{ address: { city: "Pune" } }`)**: matches ONLY if `address` has the EXACT fields `{ city: "Pune" }` in the **EXACT field order**—no extra `pin` or `country` fields allowed!
   - **Dot notation (`{ "address.city": "Pune" }`)**: digs into the nested field regardless of sibling fields (`pin`, `state`) or key order—AND uses indexes cleanly!
   - **Quotes required**: In JavaScript/mongosh, any key containing a dot (`"address.city"`) MUST be wrapped in quotes!

5. Sample data (`use profiles_db`):
*/
const sampleProfiles = [
  {
    _id: "u1",
    name: "Aarav",
    address: { city: "Pune", state: "MH", pin: 411001 },
    projects: [{ title: "API", stars: 12 }, { title: "CLI", stars: 5 }],
  },
  {
    _id: "u2",
    name: "Priya",
    address: { city: "Pune" },
    projects: [{ title: "UI", stars: 20 }],
  },
  {
    _id: "u3",
    name: "Rohan",
    address: { state: "MH", city: "Pune", pin: 411001 },
    projects: [],
  },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use profiles_db;
   db.profiles.insertMany([
     { _id: "u1", name: "Aarav", address: { city: "Pune", state: "MH", pin: 411001 }, projects: [{ title: "API", stars: 12 }, { title: "CLI", stars: 5 }] },
     { _id: "u2", name: "Priya", address: { city: "Pune" }, projects: [{ title: "UI", stars: 20 }] },
     { _id: "u3", name: "Rohan", address: { state: "MH", city: "Pune", pin: 411001 }, projects: [] }
   ]);

   // WRONG WAY: Exact subdocument match! Only matches `u2` (misses `u1` and `u3` because they have extra fields!)
   db.profiles.find({ address: { city: "Pune" } });

   // RIGHT WAY 1: Dot notation matches `u1`, `u2`, AND `u3` regardless of extra fields or key order!
   db.profiles.find({ "address.city": "Pune" });

   // RIGHT WAY 2: Multiple nested conditions with dot notation
   db.profiles.find({ "address.city": "Pune", "address.pin": 411001 });

   // RIGHT WAY 3: Querying a specific array element index via dot notation (first project has stars >= 15)
   db.profiles.find({ "projects.0.stars": { $gte: 15 } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const puneUsers = await db.collection("profiles")
   //   .find({ "address.city": "Pune", "address.pin": 411001 })
   //   .toArray();

7. Expected output:
   - `{ address: { city: "Pune" } }` (Wrong): `[ u2 ]` (misses `u1` and `u3`!).
   - `{ "address.city": "Pune" }` (Right): `[ u1, u2, u3 ]`.
   - `{ "address.city": "Pune", "address.pin": 411001 }`: `[ u1, u3 ]`.
   - `{ "projects.0.stars": { $gte: 15 } }`: `[ u2 ]` (`u2`'s first project `UI` has `stars: 20`).

8. How it works internally:
   - Dot notation traverses BSON subdocument length prefixes directly to `address -> city`.
   - You can create B-tree indexes directly on nested paths (`db.profiles.createIndex({ "address.city": 1 })`) so dot-notation queries run via `IXSCAN`.

9. Edge cases and gotchas:
   - **Field order matters in exact subdocument matching**: `{ address: { city: "Pune", state: "MH", pin: 411001 } }` matches `u1`, NOT `u3` (even though `u3` has the exact same fields in different order)!
   - **Missing intermediate field**: querying `{ "address.city": { $ne: "Pune" } }` ALSO matches documents where `address` doesn't exist at all!
   - **Deep nesting limits**: MongoDB supports up to 100 levels of nesting, though keeping nesting <= 3–4 levels is best for readability and maintainability.

10. Performance notes:
    - Index nested fields directly (`{ "address.city": 1, "address.pin": 1 }`) instead of indexing the whole `{ address: 1 }` subdocument (which only helps exact whole-object matches!).
    - SQL comparison: `SELECT * FROM profiles WHERE address_city = 'Pune';` (in normalized SQL, often requires a `JOIN addresses` table).

11. Common follow-up questions:
    - Q: Why shouldn't you index `{ address: 1 }` when queries filter on `"address.city"`?
      A: Indexing `{ address: 1 }` indexes the whole embedded object, so `{ "address.city": "Pune" }` CANNOT use it—always index `{ "address.city": 1 }` directly!
    - Q: How do you project ONLY `address.city` and `name`?
      A: `db.profiles.find({}, { name: 1, "address.city": 1, _id: 0 })`.
    - Q: What does `"projects.stars"` do vs `"projects.0.stars"`?
      A: `"projects.stars"` checks if *any* project in `projects` has matching `stars`; `"projects.0.stars"` checks strictly the *first* (index 0) project!

12. Mistakes to avoid:
    - Forgetting quotes around `"address.city"` in JavaScript (syntax error!).
    - Using whole-object matching `{ address: { city: "Pune" } }` and wondering why documents with `address.pin` aren't returned.

13. One-line answer:
    "Always use quoted dot notation (`\"address.city\": \"Pune\"`) to query or index nested fields—because whole-subdocument matching (`{ address: { city: \"Pune\" } }`) requires an exact field-for-field and key-order match."
*/

if (require.main === module) {
  console.log("06-arrays-and-embedded-docs loaded:");
  console.log(
    "Orders with single item qty>=2 & price<=100:",
    sampleOrders.filter((o) => o.items.some((i) => i.qty >= 2 && i.price <= 100)).map((o) => o._id)
  );
  console.log(
    "Profiles in Pune:",
    sampleProfiles.filter((p) => p.address.city === "Pune").map((p) => p._id)
  );
}
