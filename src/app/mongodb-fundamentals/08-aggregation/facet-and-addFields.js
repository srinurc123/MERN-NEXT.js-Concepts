/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Aggregation `$addFields` / `$set`, `$cond`, and `$facet` Pagination
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * - `$addFields` (alias `$set`): Adds computed fields while keeping ALL existing fields
 *   (unlike `$project`, which drops unmentioned fields!).
 * - `$cond` / `$ifNull`: Conditional logic and default fallbacks inside pipelines.
 * - `$facet`: Runs MULTIPLE sub-pipelines in parallel on the SAME input documents—most
 *   commonly returning **paginated items AND total count in ONE query**!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Without `$facet`, search pages need two separate round-trips (`find` + `countDocuments`).
 * `$facet` returns `{ items: [...], totalCount: [{ count: 42 }] }` in a single pass.
 *
 * ============================================================
 * 4. SYNTAX
 * ============================================================
 * db.products.aggregate([
 *   { $match: { inStock: true } },
 *   { $addFields: { tier: { $cond: [{ $gte: ["$price", 1000] }, "premium", "budget"] } } },
 *   {
 *     $facet: {
 *       items: [{ $sort: { price: 1 } }, { $skip: 0 }, { $limit: 5 }],
 *       meta: [{ $count: "total" }]
 *     }
 *   }
 * ]);
 */

// ============================================================
// 5. PRACTICAL EXAMPLE (Runnable Simulation)
// ============================================================
const products = [
  { _id: 1, name: "Mouse", price: 600, inStock: true },
  { _id: 2, name: "Keyboard", price: 1500, inStock: true },
  { _id: 3, name: "Monitor", price: 12000, inStock: true },
  { _id: 4, name: "Broken Hub", price: 400, inStock: false },
];

// Simulate $match -> $addFields ($cond) -> $facet (page 1, size 2 + totalCount)
const filtered = products
  .filter((p) => p.inStock)
  .map((p) => ({ ...p, tier: p.price >= 1000 ? "premium" : "budget" }));

const facetResult = {
  items: [...filtered].sort((a, b) => a.price - b.price).slice(0, 2),
  meta: [{ total: filtered.length }],
};

console.log("$facet result (items + total in 1 call):", JSON.stringify(facetResult, null, 2));

/*
 * ============================================================
 * 6. INTERVIEW POINTS
 * ============================================================
 * - `$project` keeps ONLY listed fields (+ `_id`); `$addFields`/`$set` keeps all existing fields.
 * - `$facet` outputs empty `meta: []` when 0 docs match—handle `result.meta[0]?.total ?? 0` safely in JS!
 * - For huge collections, two indexed queries (`find().limit()` + `countDocuments()`) can still beat `$facet`
 *   if `items` only needs an index scan (`IXSCAN`).
 */
