// ============================================================
// 1. CONCEPT NAME: `insertMany()`
// ============================================================

/*
2. WHAT IS IT?
`insertMany([doc1, doc2, ...], options)` inserts **multiple documents** into a
collection in a single database round-trip!
Options: `{ ordered: true }` (default: stops on first error) vs `{ ordered: false }`
(skips failed duplicate docs and inserts the rest!).

3. WHY DO WE NEED IT?
Calling `insertOne()` inside a `for` loop 1,000 times makes 1,000 slow network
calls. `insertMany()` sends them in bulk in 1 trip!

4. WHAT PROBLEM DOES IT SOLVE?
Fast database seeding, CSV bulk imports, and batch logging.

5. SIMPLE REAL-LIFE ANALOGY
Shipping 50 boxes in one delivery truck (`insertMany`) instead of making 50
separate car trips (`insertOne` in a loop).

6. SYNTAX
// mongosh & Node.js:
// await db.collection("products").insertMany([
//   { name: "Pen", price: 20 },
//   { name: "Notebook", price: 80 }
// ], { ordered: false });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 & 2: Comparing `ordered: true` (default) vs `ordered: false`
function simulateInsertMany(docs, { ordered = true } = {}) {
  const existingIds = new Set([2]); // Pretend _id: 2 already exists!
  const insertedIds = {};
  const errors = [];

  for (let i = 0; i < docs.length; i++) {
    const doc = docs[i];
    if (existingIds.has(doc._id)) {
      errors.push({ index: i, code: 11000, msg: `Duplicate _id: ${doc._id}` });
      if (ordered) break; // Default stops immediately on first error!
      continue;
    }
    existingIds.add(doc._id);
    insertedIds[i] = doc._id;
  }

  return {
    acknowledged: true,
    insertedCount: Object.keys(insertedIds).length,
    insertedIds,
    errors,
  };
}

const batch = [
  { _id: 1, name: "Item 1" },
  { _id: 2, name: "Duplicate!" },
  { _id: 3, name: "Item 3" },
];

console.log("ordered: true  ->", simulateInsertMany(batch, { ordered: true }));
console.log("ordered: false ->", simulateInsertMany(batch, { ordered: false }));

/*
8. STEP-BY-STEP CODE EXPLANATION
- With `ordered: true` (default), `_id: 1` inserts, `_id: 2` fails -> `_id: 3` is NEVER attempted!
- With `ordered: false`, `_id: 2` fails, and `_id: 3` STILL inserts cleanly!

9. EXPECTED OUTPUT
ordered: true  -> insertedCount: 1 (stopped at index 1)
ordered: false -> insertedCount: 2 (inserted _id 1 and 3, reported error for 2)

10. REAL-WORLD USAGE
Seeding initial categories/countries, bulk importing products from CSV/JSON.

11. COMMON MISTAKES
- Mistake: Passing an empty array `insertMany([])` -> throws an error in MongoDB!
  Always check `if (docs.length > 0)` first.

12. INTERVIEW POINTS
1. `ordered: true` vs `ordered: false` in `insertMany`: `ordered: true` (default)
   inserts sequentially and halts on the first error; `ordered: false` continues
   inserting remaining valid documents even if some fail.

13. QUICK REVISION
- `insertMany(arrayOfDocs)` inserts multiple documents in one trip.
- Guard against empty arrays (`if (!docs.length) return`).
- Use `{ ordered: false }` for bulk imports where one bad record shouldn't block valid ones.

14. PRACTICE EXERCISES
1. Write a `mongosh` `insertMany` seeding 3 sample categories.
2. Explain what happens to the 3rd document if the 2nd fails under `ordered: true` vs `ordered: false`.
*/
