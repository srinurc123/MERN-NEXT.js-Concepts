/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Aggregation Pipeline Basics (`aggregate([])`)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * An aggregation pipeline is an array of data-processing stages (`[$match, $group, $sort, ...]`)
 * executed sequentially inside MongoDB. Documents enter Stage 1, get filtered or
 * transformed, and flow into Stage 2, Stage 3, etc.
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * `find()` only fetches matching documents as they are stored. Dashboards, reports,
 * and analytics need totals, averages, grouping by category, unwinding arrays, and joins!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Performs multi-step calculations, grouping, and reshaping directly inside MongoDB's
 * compiled C++ engine—avoiding downloading tens of thousands of raw documents into Node.js!
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * A factory assembly line: Station 1 picks out red apples (`$match`), Station 2 boxes
 * them by farm (`$group`), Station 3 sorts the boxes heaviest-first (`$sort`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh / Node.js driver:
 * const report = await db.collection("orders").aggregate([
 *   { $match: { status: "paid" } },
 *   { $group: { _id: "$category", totalSales: { $sum: "$amount" } } },
 *   { $sort: { totalSales: -1 } }
 * ]).toArray();
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Pipeline Simulation)
// ============================================================
const orders = [
  { _id: 1, category: "Books", amount: 500, status: "paid" },
  { _id: 2, category: "Electronics", amount: 2500, status: "paid" },
  { _id: 3, category: "Books", amount: 300, status: "cancelled" },
  { _id: 4, category: "Books", amount: 700, status: "paid" },
];

// Simple pipeline runner simulating [$match -> $group -> $sort]
function runRevenuePipeline(docs) {
  // Stage 1: $match { status: "paid" }
  const stage1 = docs.filter((d) => d.status === "paid");

  // Stage 2: $group by category, sum amount & count orders
  const grouped = new Map();
  for (const d of stage1) {
    const entry = grouped.get(d.category) || { _id: d.category, totalSales: 0, count: 0 };
    entry.totalSales += d.amount;
    entry.count += 1;
    grouped.set(d.category, entry);
  }
  const stage2 = [...grouped.values()];

  // Stage 3: $sort { totalSales: -1 }
  return stage2.sort((a, b) => b.totalSales - a.totalSales);
}

console.log("Pipeline Output (Paid revenue by category):", runRevenuePipeline(orders));

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. Stage 1 (`$match`) immediately discards the cancelled order (`_id: 3`), leaving 3 docs.
 * 2. Stage 2 (`$group`) buckets those 3 docs by `"$category"` and sums `"$amount"`.
 * 3. Stage 3 (`$sort`) orders categories from highest revenue to lowest.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Pipeline Output (Paid revenue by category): [
 *   { _id: 'Electronics', totalSales: 2500, count: 1 },
 *   { _id: 'Books', totalSales: 1200, count: 2 }
 * ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Admin analytics dashboards (daily revenue, top-selling products, signups per month).
 * - Reshaping documents + joining related info (`$lookup`) for API responses.
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Putting `$match` AT THE END instead of FIRST! Filtering early reduces documents entering
 *   later stages and allows `$match` + initial `$sort` to use indexes!
 * - Forgetting the `$` prefix when referencing a field's VALUE (`"$amount"` vs literal string `"amount"`).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Why should `$match` usually be the very first stage in an aggregation pipeline?
 *   A: It shrinks the dataset immediately and can use standard collection indexes (like `find()`).
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `aggregate([stage1, stage2, ...])` runs stages in strict order.
 * - Put `$match` and `$sort` as early as possible for index optimization.
 * - Output of one stage becomes input to the next stage.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Add a 4th stage (`$limit: 1`) conceptually to return only the single highest-earning category.
 */
