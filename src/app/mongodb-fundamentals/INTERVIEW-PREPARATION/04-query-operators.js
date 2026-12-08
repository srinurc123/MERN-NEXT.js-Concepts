/*
===============================================================================
  FILE: 04-query-operators.js
  TOPICS: Comparison ($gt, $in), Logical ($and, $or, $not, $nor), Element ($exists, $type), Evaluation ($regex, $expr)
  QUESTIONS:
    7. Comparison and logical operators ($gt, $in, $and, $or, $not, $nor)
    8. Element and evaluation operators ($exists, $type, $regex, $expr)
===============================================================================
*/

// ============================================================================
// QUESTION 7: Comparison and logical operators ($gt, $in, $and, $or, $not, $nor) (Easy / Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests filtering syntax in MongoDB, implicit vs explicit `$and` (especially when
   applying two conditions on the SAME field!), and `$in` vs `$or`.

3. What problem it solves:
   Building rich search/filter APIs (price ranges, multi-select status tags,
   combining OR/AND filter criteria).

4. Explanation in simple English:
   - **Comparison**: `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte`, `$in` (matches any value in array), `$nin`.
   - **Logical**:
     - **Implicit `$and`**: `{ status: "active", price: { $gte: 20 } }` (comma-separated fields = AND).
     - **Explicit `$and`**: needed ONLY when combining two `$or` arrays or two conditions that can't share one object key!
     - **`$or`**: `[{ role: "admin" }, { active: true }]` (at least one condition true).
     - **`$nor`**: neither condition is true (`!(A || B)`).
     - **`$not`**: negates an operator on a single field (`{ price: { $not: { $gt: 100 } } }` — matches `<= 100` AND missing!).

5. Sample data (`use shop_db`):
*/
const sampleItems = [
  { _id: "i1", name: "Laptop", category: "tech", price: 1200, stock: 5 },
  { _id: "i2", name: "Shirt", category: "apparel", price: 35, stock: 0 },
  { _id: "i3", name: "Mouse", category: "tech", price: 25, stock: 12 },
  { _id: "i4", name: "Mug", category: "home", price: 15, stock: 8 },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use shop_db;
   db.items.insertMany([
     { _id: "i1", name: "Laptop", category: "tech", price: 1200, stock: 5 },
     { _id: "i2", name: "Shirt", category: "apparel", price: 35, stock: 0 },
     { _id: "i3", name: "Mouse", category: "tech", price: 25, stock: 12 },
     { _id: "i4", name: "Mug", category: "home", price: 15, stock: 8 }
   ]);

   // WRONG WAY: Duplicate JS object keys silently overwrite the first condition!
   // db.items.find({ $or: [{ category: "tech" }, { category: "home" }], $or: [{ stock: { $gt: 0 } }] });

   // RIGHT WAY 1: Combine `$in` (cleaner than `$or` on same field!) + range (`$gt`, `$lte`)
   db.items.find({
     category: { $in: ["tech", "home"] },
     price: { $gt: 15, $lte: 1200 },
     stock: { $gt: 0 }
   });

   // RIGHT WAY 2: Explicit `$and` when combining multiple `$or` blocks
   db.items.find({
     $and: [
       { $or: [{ category: "tech" }, { category: "home" }] },
       { $or: [{ price: { $lt: 30 } }, { stock: { $gte: 10 } }] }
     ]
   });

   // RIGHT WAY 3: `$nor` (neither tech nor out-of-stock) & `$not`
   db.items.find({ $nor: [{ category: "tech" }, { stock: 0 }] });
   db.items.find({ price: { $not: { $gt: 50 } } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const results = await db.collection("items").find({
   //   category: { $in: ["tech", "home"] },
   //   price: { $gt: 15, $lte: 1200 },
   // }).toArray();

7. Expected output:
   - Query 1 (`$in: ["tech", "home"]`, `price > 15`, `stock > 0`): returns `i1` (Laptop) and `i3` (Mouse).
   - Query 2 (`$and` of two `$or`s): returns `i3` (Mouse: tech, price 25 < 30 & stock 12) and `i4` (Mug: home, price 15 < 30).
   - Query 3 (`$nor`): returns `i4` (Mug: neither tech nor stock 0).
   - Query 4 (`$not: { $gt: 50 }`): returns `i2` (35), `i3` (25), `i4` (15).

8. How it works internally:
   - `$in` executes a sorted array of index lookups in a single index scan, whereas `$or` evaluates separate query branches and deduplicates results.
   - `$not` and `$ne` generally require scanning almost the whole index (poor selectivity) because MongoDB must also check documents where the field is missing!

9. Edge cases and gotchas:
   - **`$not` matches missing fields too**! `{ price: { $not: { $gt: 50 } } }` ALSO matches `{ _id: "i5", name: "Freebie" }` (where `price` does not exist!).
   - **`$gt` / `$lt` type bracketing**: `{ price: { $gt: 10 } }` ONLY matches numeric values (BSON strings `"99"` are NOT compared as numbers!).
   - Duplicate keys in one JS object (`{ a: 1, a: 2 }`) keep only `a: 2` in JavaScript before MongoDB ever sees the query!

10. Performance notes:
    - Prefer `$in` over `$or` when checking multiple values on the **same field** (`{ status: { $in: ["paid", "shipped"] } }`).
    - With `$or`, **every** branch in `$or` needs an index for MongoDB to avoid falling back to a full `COLLSCAN`!
    - SQL comparison: `SELECT * FROM items WHERE category IN ('tech', 'home') AND price > 15 AND stock > 0;`

11. Common follow-up questions:
    - Q: Why is `{ status: { $in: ["A", "B"] } }` preferred over `{ $or: [{ status: "A" }, { status: "B" }] }`?
      A: `$in` is shorter, clearer, and uses a single index scan instead of merging two `$or` sub-plans.
    - Q: How do you find documents where `price` is between 20 and 100 inclusive?
      A: Put both operators in the same subdocument: `{ price: { $gte: 20, $lte: 100 } }`.
    - Q: When MUST you use explicit `$and`?
      A: Whenever you need two `$or` (or two `$nor`) clauses in one query, since a JS object cannot have two `$or` keys!

12. Mistakes to avoid:
    - Writing `{ $or: [...], $or: [...] }` in a JS object (second `$or` silently overwrites the first!).
    - Assuming `{ status: { $ne: "deleted" } }` uses an index as efficiently as `{ status: "active" }` (negations scan non-matching entries too).

13. One-line answer:
    "Use comparison operators (`$gt`, `$in`) for value checks and logical operators (`$and`, `$or`, `$not`, `$nor`) to combine conditions—preferring `$in` over `$or` on the same field and explicit `$and` whenever combining multiple `$or` blocks."
*/


// ============================================================================
// QUESTION 8: Element and evaluation operators ($exists, $type, $regex, $expr) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests subtle MongoDB schema semantics (`null` vs missing field!), BSON type filtering,
   regex index usage (`^prefix` vs unanchored), and cross-field comparisons (`$expr`).

3. What problem it solves:
   Auditing messy/migrating documents (`$exists`, `$type`), prefix autocomplete (`$regex`),
   and finding documents where two fields in the same document relate to each other (`spent > budget` via `$expr`).

4. Explanation in simple English:
   - **`$exists: true | false`**: checks whether the field key is present on the document (NOTE: `{ phone: null }` STILL has `phone` existing!).
   - **`$type: "string" | "number" | "date" | ...`**: checks the BSON data type of a field.
     *Crucial*: `{ phone: null }` matches BOTH `phone: null` AND documents missing `phone`! Combine `{ phone: { $type: "null" } }` to match strictly explicit `null`.
   - **`$regex`**: pattern matching on strings (e.g., `{ name: { $regex: "^aa", $options: "i" } }`).
   - **`$expr`**: lets you use **aggregation expressions** inside `.find()`, such as comparing two fields of the SAME document (`{ $expr: { $gt: ["$spent", "$budget"] } }`)!

5. Sample data (`use audit_db`):
*/
const sampleBudgets = [
  { _id: "d1", dept: "Engineering", budget: 1000, spent: 1200, code: "ENG-01", note: null },
  { _id: "d2", dept: "Marketing", budget: 800, spent: 500, code: "MKT-02" }, // `note` is missing
  { _id: "d3", dept: "Sales", budget: "900", spent: 400, code: "eng-99", note: "OK" }, // `budget` is string!
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use audit_db;
   db.departments.insertMany([
     { _id: "d1", dept: "Engineering", budget: 1000, spent: 1200, code: "ENG-01", note: null },
     { _id: "d2", dept: "Marketing", budget: 800, spent: 500, code: "MKT-02" },
     { _id: "d3", dept: "Sales", budget: "900", spent: 400, code: "eng-99", note: "OK" }
   ]);

   // 1. Distinguish explicit `null` vs missing field:
   // `{ note: null }` matches BOTH d1 (null) AND d2 (missing)!
   db.departments.find({ note: { $type: "null" } });       // ONLY d1 (explicit null)
   db.departments.find({ note: { $exists: false } });    // ONLY d2 (missing field)

   // 2. Find data-type corruption (`budget` accidentally stored as string instead of number)
   db.departments.find({ budget: { $type: "string" } }); // d3

   // 3. Anchored regex (`^` prefix) vs case-insensitive regex
   db.departments.find({ code: { $regex: /^ENG/ } });    // Case-sensitive anchored (can use B-tree index!)
   db.departments.find({ code: { $regex: "^eng", $options: "i" } }); // Case-insensitive: d1 & d3

   // 4. WRONG WAY vs RIGHT WAY for comparing two fields in the same document:
   // WRONG: db.departments.find({ spent: { $gt: "$budget" } }); // Compares `spent` to literal string "$budget"!
   // RIGHT: Use `$expr` to compare two fields in the same document
   db.departments.find({ $expr: { $gt: ["$spent", "$budget"] } });

   // --- Node.js (`mongodb` driver) equivalent ---
   // const overBudget = await db.collection("departments")
   //   .find({ $expr: { $gt: ["$spent", "$budget"] } })
   //   .toArray();

7. Expected output:
   - `{ note: { $type: "null" } }` -> `[ d1 ]`
   - `{ note: { $exists: false } }` -> `[ d2 ]`
   - `{ budget: { $type: "string" } }` -> `[ d3 ]`
   - `{ code: { $regex: /^ENG/ } }` -> `[ d1 ]`
   - `{ $expr: { $gt: ["$spent", "$budget"] } }` -> `[ d1 ]` (Wait: note BSON type comparison! In `d3`, `400 > "900"` is false because in BSON type order Numbers < Strings, so `d3` does NOT falsely match! Still filter `{ budget: { $type: "number" } }` for safety.)

8. How it works internally:
   - **Regex & Indexes**: A case-sensitive anchored prefix regex `/^ENG/` converts into a range scan `["ENG", "ENH")` on a B-tree index (`IXSCAN`)! Adding `"i"` (case-insensitive) or removing `^` forces scanning all index/collection keys unless a case-insensitive collation index is used.
   - **`$expr`**: Evaluates expressions per document; simple `$expr` comparisons on fixed values can use indexes (MongoDB 5.0+), while field-to-field `$gt: ["$spent", "$budget"]` typically scans documents unless combined with another indexed filter!

9. Edge cases and gotchas:
   - **`{ field: null }` trap**: matches BOTH `field: null` AND docs where `field` doesn't exist at all!
   - **ReDoS / unescaped user input**: Passing raw user input like `"c++"` to `new RegExp(userInput)` crashes or causes catastrophic backtracking—ALWAYS escape regex metacharacters first!
   - **`$exists: false`** cannot eliminate index scans cleanly on standard indexes (use sparse/partial indexes if querying missing fields often).

10. Performance notes:
    - Pair `$expr` with a standard indexed filter first (`{ status: "active", $expr: ... }`) so MongoDB filters down via an index before running `$expr`.
    - SQL comparison: `SELECT * FROM departments WHERE spent > budget;` and `WHERE note IS NULL` / `code LIKE 'ENG%'`.

11. Common follow-up questions:
    - Q: How do you query ONLY documents where `email` exists AND is not `null`?
      A: `{ email: { $exists: true, $ne: null } }` (or `{ email: { $type: "string" } }`).
    - Q: How can you make case-insensitive prefix searches fast with an index?
      A: Create a collation index `{ code: 1 }, { collation: { locale: "en", strength: 2 } }` or store a lowercase field (`codeLower`) and query `/^eng/`!
    - Q: Why didn't `{ spent: { $gt: "$budget" } }` work?
      A: Normal `.find()` treats `"$budget"` as a plain string value, not a field reference—only `$expr` (and aggregation stages) interpret `"$field"` paths!

12. Mistakes to avoid:
    - Assuming `{ note: null }` only finds documents with `note: null` (it finds missing fields too!).
    - Writing `{ code: { $regex: "eng", $options: "i" } }` on millions of docs and expecting a fast index lookup.

13. One-line answer:
    "`$exists` checks field presence and `$type` checks BSON type (solving the `{ field: null }` vs missing ambiguity), `$regex` matches string patterns (only case-sensitive `^prefix` uses standard indexes well), and `$expr` enables field-to-field comparisons inside `find()`."
*/

if (require.main === module) {
  console.log("04-query-operators loaded:");
  console.log(
    "Over budget:",
    sampleBudgets.filter((d) => typeof d.budget === "number" && d.spent > d.budget).map((d) => d.dept)
  );
}
