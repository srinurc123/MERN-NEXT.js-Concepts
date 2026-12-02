/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Comparison Query Operators ($eq, $ne, $gt, $gte, $lt, $lte, $in, $nin)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * Comparison operators filter documents by comparing a field's value against
 * numbers, dates, strings, or arrays of allowed/disallowed values.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Simple `{ status: "paid" }` only checks exact equality. Real apps need ranges
 * ("price between 500 and 2000", "age >= 18", "created in last 7 days") and
 * list matching ("status is in ['pending', 'processing']").
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Lets MongoDB filter ranges and lists right inside the database engine using
 * indexes, instead of loading every document into JavaScript to run `if` checks.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Shopping filters on Amazon: "Price Under Rs 2,000 ($lte)", "Rating 4+ ($gte)",
 * and "Brand is Sony OR Apple ($in)".
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.products.find({ price: { $gte: 500, $lte: 2000 } });
 * db.orders.find({ status: { $in: ["pending", "shipped"] } });
 * db.users.find({ role: { $ne: "banned" } });
 *
 * // Operators:
 * // $eq (=), $ne (!=), $gt (>), $gte (>=), $lt (<), $lte (<=), $in, $nin
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const products = [
  { _id: 1, name: "Mouse", category: "Accessories", price: 600, rating: 4.3 },
  { _id: 2, name: "Monitor", category: "Displays", price: 12000, rating: 4.7 },
  { _id: 3, name: "Keyboard", category: "Accessories", price: 1500, rating: 4.8 },
  { _id: 4, name: "USB Cable", category: "Cables", price: 250, rating: 3.9 },
];

function matchFieldCondition(val, cond) {
  if (typeof cond !== "object" || cond === null || Array.isArray(cond)) {
    return val === cond;
  }
  for (const [op, target] of Object.entries(cond)) {
    if (op === "$eq" && val !== target) return false;
    if (op === "$ne" && val === target) return false;
    if (op === "$gt" && !(val > target)) return false;
    if (op === "$gte" && !(val >= target)) return false;
    if (op === "$lt" && !(val < target)) return false;
    if (op === "$lte" && !(val <= target)) return false;
    if (op === "$in" && !target.includes(val)) return false;
    if (op === "$nin" && target.includes(val)) return false;
  }
  return true;
}

function query(docs, filter) {
  return docs.filter((doc) =>
    Object.entries(filter).every(([field, cond]) => matchFieldCondition(doc[field], cond))
  );
}

// Example 1: Price range filter ($gte and $lte on the same field)
console.log(
  "Example 1 (Price 500..2000):",
  query(products, { price: { $gte: 500, $lte: 2000 } }).map((p) => p.name)
);

// Example 2: Category whitelist ($in) + exclude low rating ($gte)
console.log(
  "Example 2 (Accessories/Cables with rating >= 4.0):",
  query(products, {
    category: { $in: ["Accessories", "Cables"] },
    rating: { $gte: 4.0 },
  }).map((p) => p.name)
);

// Example 3: Exclude certain categories ($nin)
console.log(
  "Example 3 (Not Cables):",
  query(products, { category: { $nin: ["Cables"] } }).map((p) => p.name)
);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Combining `{ $gte: 500, $lte: 2000 }` on `price` acts as an inclusive range.
 * 2. `$in: ["Accessories", "Cables"]` matches if `category` equals any item in the array.
 * 3. Combining `category` and `rating` inside one object implicitly acts as logical AND.
 * 4. `$nin` keeps everything except `"Cables"`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Price 500..2000): [ 'Mouse', 'Keyboard' ]
 * Example 2 (Accessories/Cables with rating >= 4.0): [ 'Mouse', 'Keyboard' ]
 * Example 3 (Not Cables): [ 'Mouse', 'Monitor', 'Keyboard' ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - E-commerce price sliders (`$gte` / `$lte`).
 * - Date range reports (`createdAt: { $gte: startDate, $lt: endDate }`).
 * - Fetching multiple records by IDs (`_id: { $in: userIds }`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `{ price: { $gte: 500 }, price: { $lte: 2000 } }` in JS! Duplicate object keys
 *   overwrite each other, so only `$lte: 2000` survives! Put both inside one object.
 * - Using `$ne` or `$nin` on huge unindexed fields—they often cannot use indexes efficiently.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What happens if you write `{ age: { $gt: 18 }, age: { $lt: 30 } }` in JS?
 *   A: The second `age` key silently overwrites the first in JavaScript! Always write
 *      `{ age: { $gt: 18, $lt: 30 } }`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$eq`, `$ne`, `$gt`, `$gte`, `$lt`, `$lte` compare scalar values and dates.
 * - `$in` = value matches at least one item in array; `$nin` = matches none.
 * - Put multiple bounds for the same field inside ONE nested object.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a query for orders placed in January 2026 (`createdAt >= Jan 1` and `< Feb 1`).
 * 2. Rewrite `status === "paid" || status === "delivered"` cleanly using `$in`.
 */
