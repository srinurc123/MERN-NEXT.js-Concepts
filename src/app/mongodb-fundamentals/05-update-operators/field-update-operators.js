/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Field Update Operators ($set, $unset, $inc, $rename, $mul, $setOnInsert)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Field update operators modify specific scalar fields inside a document cleanly
 * and atomically on the database server without sending the whole document back and forth.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Imagine 50 users clicking "Like" on a post at the exact same second. If Node.js
 * read `likes = 10`, added `1`, and saved `likes = 11`, updates would overwrite each other!
 * `$inc: { likes: 1 }` executes atomically inside MongoDB so every click is counted.
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Prevents lost-update race conditions on counters (`$inc`, `$mul`), removes
 * unwanted fields (`$unset`), and safely sets or renames fields (`$set`, `$rename`).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Telling the bank teller "Add $50 to my current balance" (`$inc`) instead of asking
 * what your balance is, doing math at home, and yelling "Set my balance to $550!" while
 * another deposit is happening.
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.products.updateOne(
 *   { _id: "p1" },
 *   {
 *     $set: { title: "Pro Mouse" },
 *     $setOnInsert: { createdAt: new Date() }, // Applied ONLY if upsert creates a new doc!
 *     $inc: { stock: -1, sold: 1 },
 *     $mul: { price: 0.9 },
 *     $unset: { tempPromoCode: "" },
 *     $rename: { oldSku: "sku" }
 *   },
 *   { upsert: true }
 * );
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const product = {
  _id: "p1",
  name: "Wireless Mouse",
  price: 1000,
  stock: 15,
  sold: 20,
  tempFlag: true,
  oldCat: "Peripherals",
};

function applyFieldOperators(doc, ops) {
  if (ops.$set) Object.assign(doc, ops.$set);
  if (ops.$inc) {
    for (const [k, delta] of Object.entries(ops.$inc)) {
      doc[k] = (doc[k] || 0) + delta;
    }
  }
  if (ops.$mul) {
    for (const [k, factor] of Object.entries(ops.$mul)) {
      doc[k] = (doc[k] ?? 0) * factor;
    }
  }
  if (ops.$unset) {
    for (const k of Object.keys(ops.$unset)) delete doc[k];
  }
  if (ops.$rename) {
    for (const [oldKey, newKey] of Object.entries(ops.$rename)) {
      if (oldKey in doc) {
        doc[newKey] = doc[oldKey];
        delete doc[oldKey];
      }
    }
  }
  return doc;
}

console.log("Before:", { ...product });

// Example 1: Atomic inventory decrement + price discount + cleanup
applyFieldOperators(product, {
  $inc: { stock: -1, sold: 1 }, // atomic checkout update!
  $mul: { price: 0.8 }, // 20% discount
  $unset: { tempFlag: "" }, // remove obsolete field
  $rename: { oldCat: "category" }, // rename field cleanly
});

console.log("After:", product);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `$inc: { stock: -1, sold: 1 }` atomically decreases stock (15 -> 14) and raises sold (20 -> 21).
 * 2. `$mul: { price: 0.8 }` multiplies price (1000 -> 800).
 * 3. `$unset: { tempFlag: "" }` deletes `tempFlag` completely (the empty string value is ignored).
 * 4. `$rename: { oldCat: "category" }` moves `"Peripherals"` from `oldCat` to `category`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Before: { _id: 'p1', name: 'Wireless Mouse', price: 1000, stock: 15, sold: 20, tempFlag: true, oldCat: 'Peripherals' }
 * After: { _id: 'p1', name: 'Wireless Mouse', price: 800, stock: 14, sold: 21, category: 'Peripherals' }
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Checkout stock decrement (pair with filter `{ _id, stock: { $gte: qty } }`!).
 * - Schema cleanup migrations (`$unset`, `$rename`).
 * - View/like/vote counters (`$inc: { likes: 1 }`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Setting `{ tempFlag: null }` instead of `{ $unset: { tempFlag: "" } }` when you want the key gone.
 * - Decrementing stock without checking `{ stock: { $gte: 1 } }` in the filter -> negative stock!
 * - Reading a counter in JS (`doc.views + 1`) and writing `$set` instead of using `$inc`.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: How do you safely deduct inventory in MongoDB without overselling?
 *   A: Filter by `{ _id: productId, stock: { $gte: qty } }` and update `{ $inc: { stock: -qty } }`
 *      in ONE atomic `updateOne` call, then verify `modifiedCount === 1`!
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$set`: set/add fields; `$setOnInsert`: set ONLY when an upsert inserts a new doc.
 * - `$unset`: delete fields.
 * - `$inc`: increment/decrement atomically.
 * - `$mul`: multiply number atomically.
 * - `$rename`: rename a field name.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write ONE `updateOne` call that removes `legacyPin`, increments `failedAttempts` by 1,
 *    and sets `lastAttemptAt` to `new Date()`.
 */
