/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * $unwind Stage (Flattening Arrays in Aggregation)
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * `$unwind: "$arrayField"` splits ONE document containing an array of N items into
 * N separate documents—each keeping the parent fields plus ONE element from the array!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * You cannot directly `$group` by an item inside an embedded array (e.g., "Top-selling
 * SKU across all orders" or "Most popular blog tag"). `$unwind` flattens the array
 * first so `$match` and `$group` can aggregate individual items!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Unlocks array-element analytics (tag clouds, product sales counts inside orders)
 * without forcing you to normalize embedded arrays into separate collections.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Turning 1 grocery receipt with 3 items into 3 individual item slips so you can pile
 * all "Milk" slips together across everyone's receipts and count how many cartons sold!
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // Basic unwind (drops docs where array is empty [] or missing!):
 * { $unwind: "$items" }
 *
 * // Preserve docs even if the array is empty [] or missing (like LEFT JOIN!):
 * { $unwind: { path: "$items", preserveNullAndEmptyArrays: true } }
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const orders = [
  {
    _id: "o1",
    items: [
      { sku: "BOOK", qty: 2, price: 300 },
      { sku: "PEN", qty: 5, price: 20 },
    ],
  },
  {
    _id: "o2",
    items: [{ sku: "BOOK", qty: 1, price: 300 }],
  },
  { _id: "o3", items: [] }, // empty order!
];

// Example 1: Default $unwind drops empty/missing arrays (o3 disappears)
function unwind(docs, field, preserveEmpty = false) {
  const out = [];
  for (const doc of docs) {
    const arr = doc[field];
    if (!Array.isArray(arr) || arr.length === 0) {
      if (preserveEmpty) {
        const { [field]: _omitted, ...rest } = doc;
        out.push(rest);
      }
      continue;
    }
    for (const el of arr) {
      out.push({ ...doc, [field]: el });
    }
  }
  return out;
}

const unwound = unwind(orders, "items");
console.log("Example 1 ($unwind '$items' count):", unwound.length, "docs (o3 dropped)");

// Example 2: Calculate units sold & revenue per SKU after $unwind
const skuTotals = {};
for (const doc of unwound) {
  const { sku, qty, price } = doc.items;
  if (!skuTotals[sku]) skuTotals[sku] = { _id: sku, unitsSold: 0, revenue: 0 };
  skuTotals[sku].unitsSold += qty;
  skuTotals[sku].revenue += qty * price;
}
console.log("Example 2 (Top SKUs after $unwind + $group):", Object.values(skuTotals));

// Example 3: With preserveNullAndEmptyArrays: true
console.log("Example 3 (preserveNullAndEmptyArrays):", unwind(orders, "items", true).length, "docs");

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `o1` has 2 items -> `$unwind` produces 2 docs (`o1 + BOOK`, `o1 + PEN`).
 * 2. `o2` has 1 item -> produces 1 doc (`o2 + BOOK`).
 * 3. `o3` has `items: []` -> dropped by default (3 total docs), or kept if `preserveNullAndEmptyArrays: true` (4 docs).
 * 4. `$group` by `"$items.sku"` now cleanly sums `qty` and `qty * price` per SKU!
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * Example 1 ($unwind '$items' count): 3 docs (o3 dropped)
 * Example 2 (Top SKUs after $unwind + $group): [ { _id: 'BOOK', unitsSold: 3, revenue: 900 }, { _id: 'PEN', unitsSold: 5, revenue: 100 } ]
 * Example 3 (preserveNullAndEmptyArrays): 4 docs
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Tag popularity leaderboard (`$unwind: "$tags"` -> `$group: { _id: "$tags", count: { $sum: 1 } }`).
 * - Order line-item sales analytics (`$unwind: "$items"` -> `$group` by `items.productId`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Using `$unwind` BEFORE `$match` on top-level fields (`status: "paid"`): always filter
 *   cancelled orders FIRST with `$match` so you don't multiply junk documents!
 * - Accidentally dropping documents with empty `tags: []` when you meant `preserveNullAndEmptyArrays: true`.
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What happens in `$unwind` when a document has an empty array `[]` or missing field?
 *   A: By default MongoDB drops that document from the pipeline unless you pass
 *      `{ path: "$field", preserveNullAndEmptyArrays: true }`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `$unwind` turns 1 doc with N array elements into N docs.
 * - Put `$match` before `$unwind` when filtering parent fields.
 * - Use `preserveNullAndEmptyArrays: true` to keep empty/missing docs.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write an aggregation pipeline to find the top 5 most used `tags` across published blog posts.
 */
