/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Pipeline Stages: $match, $project, $sort, $limit, $skip
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * These five core stages mirror CRUD filtering, projection, sorting, and pagination
 * inside an aggregation pipeline—plus `$project` can compute NEW fields too!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Real pipelines rarely just group data—they filter early (`$match`), compute derived
 * fields like `lineTotal = price * qty` (`$project`), sort (`$sort`), and paginate (`$skip`, `$limit`).
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Lets you combine filtering, math/string transformations, sorting, and pagination in
 * one declarative pipeline rather than post-processing in JavaScript.
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Processing invoices: keep only this month's (`$match`), calculate `price * qty` and
 * hide internal codes (`$project`), sort highest-first (`$sort`), and print top 5 (`$limit`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * db.products.aggregate([
 *   { $match: { inStock: true } },
 *   { $project: { name: 1, finalPrice: { $multiply: ["$price", 0.9] }, _id: 0 } },
 *   { $sort: { finalPrice: 1 } },
 *   { $skip: 0 },
 *   { $limit: 5 }
 * ]);
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Runnable Simulation)
// ============================================================
const items = [
  { _id: 1, name: "Mouse", price: 600, discountPct: 10, inStock: true },
  { _id: 2, name: "Monitor", price: 10000, discountPct: 20, inStock: true },
  { _id: 3, name: "Webcam", price: 2000, discountPct: 0, inStock: false },
  { _id: 4, name: "Keyboard", price: 1500, discountPct: 10, inStock: true },
];

// Simulate: $match -> $project (computed finalPrice) -> $sort -> $skip -> $limit
const matched = items.filter((i) => i.inStock === true);
const projected = matched.map((i) => ({
  name: i.name,
  finalPrice: Math.round(i.price * (1 - i.discountPct / 100)),
}));
const sorted = projected.sort((a, b) => a.finalPrice - b.finalPrice);
const paginated = sorted.slice(1, 1 + 2); // $skip: 1, $limit: 2

console.log("All projected & sorted:", sorted);
console.log("After $skip:1, $limit:2:", paginated);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `$match` filters `inStock: true`, dropping `Webcam`.
 * 2. `$project` computes `finalPrice` on the server and drops `_id` and `discountPct`.
 * 3. `$sort` orders by the NEW computed field `finalPrice` (`540`, `1350`, `8000`).
 * 4. `$skip: 1` skips `Mouse`, and `$limit: 2` returns `Keyboard` and `Monitor`.
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * All projected & sorted: [ { name: 'Mouse', finalPrice: 540 }, { name: 'Keyboard', finalPrice: 1350 }, { name: 'Monitor', finalPrice: 8000 } ]
 * After $skip:1, $limit:2: [ { name: 'Keyboard', finalPrice: 1350 }, { name: 'Monitor', finalPrice: 8000 } ]
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Leaderboards, search results with computed score, and paginated admin tables.
 * - Using `$addFields` / `$set` when you want to ADD computed fields without manually listing
 *   every existing field to keep (unlike `$project`).
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Putting `$limit` BEFORE `$sort` when you want "Top 5"—doing `$limit` first cuts off
 *   random documents before sorting! Always `$sort` THEN `$limit` (and `$skip` before `$limit`).
 * - Writing `$project` forgetting it drops unlisted fields (`$addFields` keeps all existing fields).
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: Difference between `$project` and `$addFields` (`$set`)?
 *   A: `$project` reshapes the document (only specified fields survive); `$addFields` keeps
 *      all existing fields and just adds or overwrites specified ones.
 * - Q: Why does `$skip` come before `$limit` in pagination pipelines?
 *   A: If `$limit: 5` came before `$skip: 5`, you'd limit to 5 docs and then skip all 5 = empty result!
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - Order for Top-N / Pagination: `$match` -> `$sort` -> `$skip` -> `$limit` -> `$project`.
 * - `$project` can rename or compute fields (`$concat`, `$multiply`, `$cond`).
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. Write a pipeline that filters `{ role: "employee" }`, creates `fullName` using `$concat`,
 *    sorts alphabetically by `fullName`, and returns page 2 (10 per page).
 */
