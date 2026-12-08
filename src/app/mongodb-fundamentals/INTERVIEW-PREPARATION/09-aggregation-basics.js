/*
===============================================================================
  FILE: 09-aggregation-basics.js
  TOPICS: Aggregation Pipeline ($match, $group, $project, $sort), Sales & Top-N Analytics
  QUESTIONS:
   17. The aggregation pipeline: $match, $group, $project, $sort
   18. Practical tasks: total sales per category and top N customers
===============================================================================
*/

// ============================================================================
// QUESTION 17: The aggregation pipeline: $match, $group, $project, $sort (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests understanding of MongoDB's stage-by-stage data transformation pipeline,
   why stage ORDER matters for performance (`$match` & `$sort` early!), and `$group` syntax.

3. What problem it solves:
   Computes server-side analytics, sums, averages, and reshaped reports directly inside
   MongoDB instead of downloading 100,000 raw documents into Node.js memory!

4. Explanation in simple English:
   - An **Aggregation Pipeline** is an array of stages (`[stage1, stage2, ...]`) where
     the output documents of one stage flow as input into the next stage—just like Unix pipes!
   - **Core 4 Stages**:
     1) **`$match`**: filters documents (identical syntax to `.find()`). Put as FIRST stage so indexes are used!
     2) **`$group`**: groups documents by `_id` (e.g. `_id: "$category"` or `_id: null` for grand total)
        and runs accumulators (`$sum`, `$avg`, `$min`, `$max`, `$push`, `$addToSet`).
     3) **`$project`**: shapes output fields (include `1`, exclude `0`, rename, or compute expressions).
     4) **`$sort`**: sorts documents (`1` asc, `-1` desc) — note `$group` does NOT guarantee output order!

5. Sample data (`use analytics_db`):
*/
const sampleTxns = [
  { _id: "t1", category: "tech", status: "paid", amount: 500, customer: "Aarav" },
  { _id: "t2", category: "tech", status: "paid", amount: 300, customer: "Priya" },
  { _id: "t3", category: "books", status: "paid", amount: 50, customer: "Aarav" },
  { _id: "t4", category: "tech", status: "refunded", amount: 200, customer: "Rohan" },
];

/*
6. Query / code (mongosh + Node.js driver + Wrong vs Right stage ordering):

   // --- mongosh (fresh database setup) ---
   use analytics_db;
   db.txns.insertMany([
     { _id: "t1", category: "tech", status: "paid", amount: 500, customer: "Aarav" },
     { _id: "t2", category: "tech", status: "paid", amount: 300, customer: "Priya" },
     { _id: "t3", category: "books", status: "paid", amount: 50, customer: "Aarav" },
     { _id: "t4", category: "tech", status: "refunded", amount: 200, customer: "Rohan" }
   ]);

   // WRONG WAY: Putting `$group` BEFORE `$match` scans & groups ALL docs (even refunded ones) and loses index usage!
   // db.txns.aggregate([{ $group: { _id: { category: "$category", status: "$status" }, total: { $sum: "$amount" } } }, { $match: { "_id.status": "paid" } }]);

   // RIGHT WAY: `$match` first (uses `{ status: 1 }` index!) -> `$group` -> `$project` -> `$sort`
   db.txns.aggregate([
     { $match: { status: "paid" } },
     {
       $group: {
         _id: "$category",
         revenue: { $sum: "$amount" },
         orderCount: { $sum: 1 },
         avgOrder: { $avg: "$amount" }
       }
     },
     {
       $project: {
         _id: 0,
         category: "$_id",
         revenue: 1,
         orderCount: 1,
         avgOrder: { $round: ["$avgOrder", 2] }
       }
     },
     { $sort: { revenue: -1 } }
   ]);

   // --- Node.js (`mongodb` driver) / Mongoose equivalent ---
   // const report = await db.collection("txns").aggregate([
   //   { $match: { status: "paid" } },
   //   { $group: { _id: "$category", revenue: { $sum: "$amount" }, orderCount: { $sum: 1 } } },
   //   { $sort: { revenue: -1 } }
   // ]).toArray(); // Note: Mongoose `Model.aggregate([...])` already resolves to an array (no `.toArray()`)!

7. Expected output:
   [
     { category: "tech", revenue: 800, orderCount: 2, avgOrder: 400 },
     { category: "books", revenue: 50, orderCount: 1, avgOrder: 50 }
   ]

8. How it works internally:
   - MongoDB's pipeline optimizer automatically coalesces/reorders compatible stages (like `$match` after `$project` if safe),
     but putting `$match` and `$sort` at the very start guarantees **index acceleration** (`IXSCAN`).
   - Each `$group` stage has a **100 MB RAM limit**; pass `{ allowDiskUse: true }` (default in MongoDB 6.0+ for pipelines exceeding memory) for massive datasets.

9. Edge cases and gotchas:
   - **`$group` requires `_id`**: forgetting `_id` throws an error! Use `_id: null` when aggregating the entire collection into 1 summary row.
   - **`$sum: 1` vs `$sum: "$amount"`**: `$sum: 1` counts documents; `$sum: "$field"` sums numeric values (missing/null fields contribute `0`).
   - **`$group` output order is NOT guaranteed**: even if input was sorted, `$group` hashes keys—always `$sort` AFTER `$group`!

10. Performance notes:
    - Index `{ status: 1 }` (or `{ status: 1, category: 1, amount: 1 }`) so the initial `$match` filters fast before `$group` hashes keys.
    - SQL comparison: `SELECT category, SUM(amount) AS revenue, COUNT(*) AS order_count, AVG(amount) AS avg_order FROM txns WHERE status = 'paid' GROUP BY category ORDER BY revenue DESC;`

11. Common follow-up questions:
    - Q: What is the difference between `$project` and `$addFields`?
      A: `$project` drops all fields you don't explicitly include (`1`); `$addFields` (alias `$set`) keeps ALL existing fields and just adds or overwrites specific ones!
    - Q: How do you compute a grand total across all documents with no grouping key?
      A: Use `{ $group: { _id: null, grandTotal: { $sum: "$amount" } } }`.
    - Q: What is the difference between `db.col.aggregate(...)` in `mongodb` driver vs `Model.aggregate(...)` in Mongoose?
      A: Driver returns an `AggregationCursor` (needs `.toArray()`), while Mongoose `await Model.aggregate(...)` returns an array directly—AND Mongoose `pre("find")` middleware does NOT run automatically on `aggregate()`!

12. Mistakes to avoid:
    - Putting `$match` AFTER `$group` when you could filter raw documents BEFORE grouping.
    - Forgetting the `$` prefix when referencing a field value (`_id: "category"` groups every doc under the literal string `"category"`, instead of `_id: "$category"`!).

13. One-line answer:
    "The aggregation pipeline processes documents sequentially through stages—put `$match` first to leverage indexes, use `$group` with `_id` and accumulators like `$sum`/`$avg`, reshape with `$project`, and `$sort` afterward."
*/


// ============================================================================
// QUESTION 18: Practical tasks: total sales per category and top N customers (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests turning real business requirements ("total sales per category" and "top 3 customers
   by total spend") into clean multi-stage aggregation pipelines involving `$unwind`,
   `$multiply`, `$group`, `$sort`, and `$limit`.

3. What problem it solves:
   Powering admin analytics dashboards, leaderboards, revenue-by-category pie charts,
   and VIP customer identification.

4. Explanation in simple English:
   - **Task A (Total sales per category)** when orders have an `items` array `[{ category, qty, price }]`:
     1) `$match`: filter only `"paid"` orders.
     2) `$unwind: "$items"`: flatten each order's `items` array into individual line-item docs.
     3) `$group`: group by `"$items.category"`, summing `{ $multiply: ["$items.qty", "$items.price"] }` and units sold (`$sum: "$items.qty"`).
     4) `$sort`: descending by `totalSales`.
   - **Task B (Top N Customers by Spend)**:
     1) `$match`: `{ status: "paid" }`.
     2) `$group`: by `"$customerId"`, summing `"$orderTotal"` and counting `"$sum": 1` orders.
     3) `$sort`: `{ totalSpent: -1, _id: 1 }` (deterministic tie-breaker!).
     4) `$limit`: `N` (e.g., `2`).
     5) Optional `$lookup` to enrich customer name/email AFTER limiting to top N (joining only N docs instead of 100,000!).

5. Sample data (`use sales_db`):
*/
const sampleSalesOrders = [
  {
    _id: "ord1",
    customerId: "c1",
    status: "paid",
    items: [
      { category: "electronics", qty: 1, price: 800 },
      { category: "accessories", qty: 2, price: 25 },
    ],
    orderTotal: 850,
  },
  {
    _id: "ord2",
    customerId: "c2",
    status: "paid",
    items: [{ category: "electronics", qty: 1, price: 1200 }],
    orderTotal: 1200,
  },
  {
    _id: "ord3",
    customerId: "c1",
    status: "paid",
    items: [{ category: "accessories", qty: 4, price: 15 }],
    orderTotal: 60,
  },
  {
    _id: "ord4",
    customerId: "c3",
    status: "cancelled",
    items: [{ category: "electronics", qty: 5, price: 500 }],
    orderTotal: 2500,
  },
];

/*
6. Query / code (mongosh + Node.js driver):

   // --- mongosh (fresh database setup) ---
   use sales_db;
   db.orders.insertMany([
     { _id: "ord1", customerId: "c1", status: "paid", items: [{ category: "electronics", qty: 1, price: 800 }, { category: "accessories", qty: 2, price: 25 }], orderTotal: 850 },
     { _id: "ord2", customerId: "c2", status: "paid", items: [{ category: "electronics", qty: 1, price: 1200 }], orderTotal: 1200 },
     { _id: "ord3", customerId: "c1", status: "paid", items: [{ category: "accessories", qty: 4, price: 15 }], orderTotal: 60 },
     { _id: "ord4", customerId: "c3", status: "cancelled", items: [{ category: "electronics", qty: 5, price: 500 }], orderTotal: 2500 }
   ]);

   // Task A: Total sales and units sold per category (excluding cancelled orders!)
   db.orders.aggregate([
     { $match: { status: "paid" } },
     { $unwind: "$items" },
     {
       $group: {
         _id: "$items.category",
         totalSales: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
         unitsSold: { $sum: "$items.qty" }
       }
     },
     { $project: { _id: 0, category: "$_id", totalSales: 1, unitsSold: 1 } },
     { $sort: { totalSales: -1 } }
   ]);

   // Task B: Top N (N = 2) customers by total spend
   db.orders.aggregate([
     { $match: { status: "paid" } },
     {
       $group: {
         _id: "$customerId",
         totalSpent: { $sum: "$orderTotal" },
         ordersCount: { $sum: 1 }
       }
     },
     { $sort: { totalSpent: -1, _id: 1 } },
     { $limit: 2 },
     { $project: { _id: 0, customerId: "$_id", totalSpent: 1, ordersCount: 1 } }
   ]);

   // --- Node.js (`mongodb` driver) reusable helper ---
   // async function getTopCustomers(db, limit = 5) {
   //   return db.collection("orders").aggregate([
   //     { $match: { status: "paid" } },
   //     { $group: { _id: "$customerId", totalSpent: { $sum: "$orderTotal" }, ordersCount: { $sum: 1 } } },
   //     { $sort: { totalSpent: -1, _id: 1 } },
   //     { $limit: limit }
   //   ]).toArray();
   // }

7. Expected output:
   - Task A (Total sales per category):
     `[ { category: "electronics", totalSales: 2000, unitsSold: 2 }, { category: "accessories", totalSales: 110, unitsSold: 6 } ]`
     (`ord4` cancelled electronics 2500 is excluded!)
   - Task B (Top 2 customers):
     `[ { customerId: "c2", totalSpent: 1200, ordersCount: 1 }, { customerId: "c1", totalSpent: 910, ordersCount: 2 } ]`

8. How it works internally:
   - `$match: { status: "paid" }` runs first via index, discarding cancelled orders immediately.
   - `$unwind: "$items"` duplicates each order once per element in `items`.
   - When `$sort` is immediately followed by `$limit: N`, MongoDB uses a **top-k heapsort** algorithm (keeping only N items in memory instead of sorting all millions of grouped rows!).

9. Edge cases and gotchas:
   - Missing/null `qty` or `price` -> `$multiply` returns `null` (or use `{ $ifNull: ["$items.qty", 0] }`).
   - Empty `items: []` -> `$unwind: "$items"` drops the document silently (fine for sales totals, or use `preserveNullAndEmptyArrays: true` when counting all orders).
   - Ties on `totalSpent` -> always include `_id: 1` as secondary sort key so Top N order is deterministic.

10. Performance notes:
    - Always `$limit: N` BEFORE `$lookup` when enriching Top N customers with user profiles—doing `$lookup` on 2 docs instead of 1,000,000 docs is orders of magnitude faster!
    - SQL comparison: `SELECT customer_id, SUM(order_total) AS total_spent FROM orders WHERE status = 'paid' GROUP BY customer_id ORDER BY total_spent DESC LIMIT 2;`

11. Common follow-up questions:
    - Q: How do you find the **Nth highest** customer (e.g., 2nd highest only)?
      A: Sort `{ totalSpent: -1 }`, `$skip: 1`, `$limit: 1` (or `$group` by `totalSpent` first if tied scores should count as one rank!).
    - Q: How would you attach each customer's name from the `customers` collection to Task B?
      A: Append `$lookup: { from: "customers", localField: "_id", foreignField: "_id", as: "customer" }` AFTER `$limit: 2`!
    - Q: Why does MongoDB merge `$sort` + `$limit` into a top-k sort?
      A: Keeping a bounded heap of size `N` uses O(N) memory instead of O(M log M) full sorting and avoids the 100 MB sort cap.

12. Mistakes to avoid:
    - Doing `$lookup` on `customers` BEFORE `$group` + `$limit` (wasting millions of joins only to throw almost all of them away!).
    - Forgetting `{ $match: { status: "paid" } }` and counting cancelled/refunded orders in revenue.

13. One-line answer:
    "Filter valid orders first with `$match`, `$unwind` line items when grouping by nested category, aggregate totals with `$group` (`$sum` + `$multiply`), `$sort` descending, and `$limit: N` before any `$lookup` enrichment."
*/

if (require.main === module) {
  console.log("09-aggregation-basics loaded:");
  const byCustomer = sampleSalesOrders
    .filter((o) => o.status === "paid")
    .reduce((acc, o) => {
      acc[o.customerId] = (acc[o.customerId] || 0) + o.orderTotal;
      return acc;
    }, {});
  console.log("Paid spend by customer:", byCustomer);
}
