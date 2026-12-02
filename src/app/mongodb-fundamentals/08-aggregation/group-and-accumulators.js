/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * $group Stage and Accumulators ($sum, $avg, $min, $max, $push, $addToSet)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * `$group` buckets incoming documents by a grouping key (`_id`) and runs accumulator
 * operators (`$sum`, `$avg`, `$min`, `$max`, `$push`, `$addToSet`) on each bucket—
 * just like SQL's `GROUP BY`.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Reports need summaries: "Total sales per city", "Average rating per product",
 * "Highest/lowest price per category", or "Grand total across the whole collection".
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Aggregates millions of raw transactions into tiny summary documents directly
 * inside MongoDB instead of looping over every record in Node.js.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Sorting a pile of receipts into separate jars labeled by Month (`_id: "$month"`),
 * then writing the total spent (`$sum`), average receipt (`$avg`), and max bill (`$max`)
 * on each jar!
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Group by category:
 * {
 *   $group: {
 *     _id: "$category",
 *     orderCount: { $sum: 1 },          // adds 1 per doc!
 *     totalRevenue: { $sum: "$amount" },
 *     avgOrder: { $avg: "$amount" },
 *     maxOrder: { $max: "$amount" },
 *     minOrder: { $min: "$amount" },
 *     productNames: { $addToSet: "$product" }
 *   }
 * }
 * // Group ALL documents into 1 grand total: set _id: null
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const sales = [
  { city: "Mumbai", product: "Laptop", amount: 60000 },
  { city: "Mumbai", product: "Mouse", amount: 1000 },
  { city: "Delhi", product: "Laptop", amount: 62000 },
  { city: "Mumbai", product: "Laptop", amount: 60000 },
];

function groupBy(docs, keyFn) {
  const buckets = new Map();
  for (const d of docs) {
    const key = keyFn(d);
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(d);
  }
  return [...buckets.entries()].map(([key, items]) => {
    const amounts = items.map((i) => i.amount);
    return {
      _id: key,
      orderCount: items.length, // $sum: 1
      totalRevenue: amounts.reduce((a, b) => a + b, 0), // $sum: "$amount"
      avgOrder: Math.round(amounts.reduce((a, b) => a + b, 0) / items.length), // $avg
      minOrder: Math.min(...amounts), // $min
      maxOrder: Math.max(...amounts), // $max
      uniqueProducts: [...new Set(items.map((i) => i.product))], // $addToSet
    };
  });
}

// Example 1: Group by city
console.log("Example 1 (Grouped by city):", groupBy(sales, (s) => s.city));

// Example 2: Grand total across whole collection (`_id: null`)
console.log("Example 2 (Grand total with _id: null):", groupBy(sales, () => null));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `_id: "$city"` creates two buckets (`"Mumbai"` with 3 orders, `"Delhi"` with 1 order).
 * 2. `{ $sum: 1 }` counts docs per bucket; `{ $sum: "$amount" }` sums their amounts.
 * 3. `$addToSet` collects unique product names (`["Laptop", "Mouse"]`), whereas `$push`
 *    would keep `"Laptop"` twice in Mumbai!
 * 4. `_id: null` puts every document into a single bucket for overall totals.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 (Grouped by city): [
 *   { _id: 'Mumbai', orderCount: 3, totalRevenue: 121000, avgOrder: 40333, minOrder: 1000, maxOrder: 60000, uniqueProducts: [ 'Laptop', 'Mouse' ] },
 *   { _id: 'Delhi', orderCount: 1, totalRevenue: 62000, avgOrder: 62000, minOrder: 62000, maxOrder: 62000, uniqueProducts: [ 'Laptop' ] }
 * ]
 * Example 2 (Grand total with _id: null): [ { _id: null, orderCount: 4, totalRevenue: 183000, ... } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Monthly revenue charts (`_id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }`).
 * - Counting users per role or status (`_id: "$status", count: { $sum: 1 }`).
 * - Computing average product ratings from a `reviews` collection (`_id: "$productId"`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Writing `$sum: "$1"` instead of `$sum: 1` for counting documents!
 * - Expecting `$group` output to keep previous fields automatically—only `_id` and the
 *   explicitly accumulated fields exist after `$group`!
 * - Expecting `$group` to preserve sort order (`$group` uses hashing and scrambles order -> add `$sort` AFTER `$group`!).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: How do you compute a collection-wide sum without grouping by any field?
 *   A: Use `{ $group: { _id: null, total: { $sum: "$amount" } } }`.
 * - Q: Difference between `$push` and `$addToSet` inside `$group`?
 *   A: `$push` includes every value (with duplicates); `$addToSet` keeps only unique values.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `_id` defines the group key (`"$field"` or `null` for all).
 * - `$sum: 1` counts documents; `$sum: "$field"` totals numeric fields.
 * - Always put `$sort` AFTER `$group` if sorted buckets are needed.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a `$group` stage that calculates total spend and order count per `customerId`,
 *    then add a `$match` stage AFTER it to keep only VIP customers (`totalSpend >= 10000` -> SQL `HAVING`!).
 */
