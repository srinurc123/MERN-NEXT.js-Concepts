/*
===============================================================================
  FILE: 25-interview-scenarios.js
  TOPICS: Classic Aggregation Challenges (2nd Highest Salary, Conditional Group, Anti-Join Users With No Orders), Slow Query Walkthrough
  QUESTIONS:
   49. Classic query challenges: second highest salary, group by with a condition, find users with no orders
   50. Slow query walkthrough: diagnose and fix using explain() and indexes
===============================================================================
*/

// ============================================================================
// QUESTION 49: Classic query challenges: second highest salary, group by with a condition, find users with no orders (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests translating famous SQL interview puzzles into idiomatic MongoDB queries
   and aggregations—especially handling salary **ties** and **anti-joins** (`LEFT JOIN ... WHERE right.id IS NULL`).

3. What problem it solves:
   Real reporting queries: ranking with ties, conditional aggregation (`COUNT(CASE WHEN ...)`),
   and finding inactive/churned customers who never placed an order.

4. Explanation in simple English:
   - **Challenge A: Second Highest Salary (handling ties!)**
     - *Wrong naive approach*: `.sort({ salary: -1 }).skip(1).limit(1)` fails if TWO employees share the top salary (`[100k, 100k, 90k]` returns `100k` instead of `90k`!).
     - *Right approach*: `$group` by `_id: "$salary"` FIRST to deduplicate salaries, THEN `$sort: { _id: -1 }`, `$skip: 1`, `$limit: 1` (or `$lookup` employees matching that salary)!
   - **Challenge B: Group By with a Condition (e.g., total orders AND paid revenue per user in one pass)**
     - Use `$cond: [condition, trueVal, falseVal]` inside `$sum` (`paidRevenue: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] } }`)!
     - Need SQL **`HAVING`** (`count > 1`)? Put `$match` **AFTER** `$group`!
   - **Challenge C: Find Users With NO Orders (SQL `LEFT JOIN ... WHERE o.id IS NULL`)**
     - `$lookup` from `users` to `orders` (`as: "orders"`), then `$match: { orders: { $size: 0 } }` (or `{ "orders.0": { $exists: false } }`, or `{ orders: [] }`)!

5. Sample data (`use interview_db`):
*/
const sampleEmployees = [
  { _id: "e1", name: "Aarav", dept: "Eng", salary: 120000 },
  { _id: "e2", name: "Priya", dept: "Eng", salary: 120000 }, // Tied for #1!
  { _id: "e3", name: "Rohan", dept: "Sales", salary: 95000 }, // True #2 distinct salary!
  { _id: "e4", name: "Neha", dept: "Eng", salary: 80000 },
];
const sampleChallengeUsers = [
  { _id: "u1", name: "Aarav" },
  { _id: "u2", name: "Priya" },
  { _id: "u3", name: "Rohan" },
];
const sampleChallengeOrders = [
  { _id: "o1", userId: "u1", status: "paid", amount: 500 },
  { _id: "o2", userId: "u1", status: "refunded", amount: 200 },
  { _id: "o3", userId: "u2", status: "paid", amount: 150 },
  // Note: `u3` (Rohan) has ZERO orders!
];

/*
6. Query / code (mongosh solutions for all 3 challenges + Wrong vs Right):

   // --- mongosh (fresh database setup) ---
   use interview_db;
   db.employees.insertMany([
     { _id: "e1", name: "Aarav", dept: "Eng", salary: 120000 },
     { _id: "e2", name: "Priya", dept: "Eng", salary: 120000 },
     { _id: "e3", name: "Rohan", dept: "Sales", salary: 95000 },
     { _id: "e4", name: "Neha", dept: "Eng", salary: 80000 }
   ]);
   db.users.insertMany([
     { _id: "u1", name: "Aarav" },
     { _id: "u2", name: "Priya" },
     { _id: "u3", name: "Rohan" }
   ]);
   db.orders.insertMany([
     { _id: "o1", userId: "u1", status: "paid", amount: 500 },
     { _id: "o2", userId: "u1", status: "refunded", amount: 200 },
     { _id: "o3", userId: "u2", status: "paid", amount: 150 }
   ]);
   db.orders.createIndex({ userId: 1 }); // Crucial for $lookup performance!

   // --- CHALLENGE A: Second Highest Salary (Tie-Safe!) ---
   // WRONG WAY: db.employees.find().sort({ salary: -1 }).skip(1).limit(1); // Returns Priya (120000) instead of 95000!
   // RIGHT WAY: Deduplicate salaries with `$group` first!
   db.employees.aggregate([
     { $group: { _id: "$salary", employees: { $push: "$name" } } },
     { $sort: { _id: -1 } },
     { $skip: 1 },
     { $limit: 1 },
     { $project: { _id: 0, secondHighestSalary: "$_id", employees: 1 } }
   ]);

   // --- CHALLENGE B: Conditional Group By (Total orders + Paid revenue + SQL HAVING filter) ---
   db.orders.aggregate([
     {
       $group: {
         _id: "$userId",
         totalOrders: { $sum: 1 },
         paidOrders: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, 1, 0] } },
         paidRevenue: { $sum: { $cond: [{ $eq: ["$status", "paid"] }, "$amount", 0] } }
       }
     },
     // Equivalent to SQL `HAVING totalOrders >= 1 AND paidRevenue > 200`
     { $match: { paidRevenue: { $gt: 200 } } }
   ]);

   // --- CHALLENGE C: Find Users With NO Orders (Anti-Join) ---
   // Pipeline `$lookup` with `$limit: 1` stops scanning orders for a user after finding just 1 order!
   db.users.aggregate([
     {
       $lookup: {
         from: "orders",
         let: { uid: "$_id" },
         pipeline: [
           { $match: { $expr: { $eq: ["$userId", "$$uid"] } } },
           { $limit: 1 },
           { $project: { _id: 1 } }
         ],
         as: "anyOrder"
       }
     },
     { $match: { anyOrder: { $size: 0 } } },
     { $project: { anyOrder: 0 } }
   ]);

7. Expected output:
   - Challenge A (2nd highest salary): `[ { secondHighestSalary: 95000, employees: ["Rohan"] } ]`.
   - Challenge B (Conditional group + HAVING `paidRevenue > 200`): `[ { _id: "u1", totalOrders: 2, paidOrders: 1, paidRevenue: 500 } ]`.
   - Challenge C (Users with NO orders): `[ { _id: "u3", name: "Rohan" } ]`.

8. How it works internally:
   - In Challenge C, using pipeline `$lookup` with `{ $limit: 1 }` avoids pulling all 10,000 orders for active user `u1` into memory—it stops at the first matching order index entry and discards `u1` immediately!

9. Edge cases and gotchas:
   - **All employees earn the same salary** (`[100k, 100k]`): `$skip: 1` returns `[]` (no second highest salary exists—handle empty array cleanly in Node.js!).
   - **Missing `orders.userId` index**: Without `db.orders.createIndex({ userId: 1 })`, Challenge C runs a full `COLLSCAN` on `orders` for every single user!

10. Performance notes:
    - Index `{ salary: -1 }` on `employees` and `{ userId: 1 }` on `orders`.
    - SQL comparisons:
      A: `SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);` (or `DENSE_RANK() = 2`).
      B: `SELECT user_id, SUM(CASE WHEN status='paid' THEN amount ELSE 0 END) AS paid_revenue FROM orders GROUP BY user_id HAVING paid_revenue > 200;`.
      C: `SELECT u.* FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE o.id IS NULL;`.

11. Common follow-up questions:
    - Q: In MongoDB 5.0+, how else can you solve "Nth highest salary per department" cleanly?
      A: Use the `$setWindowFields` stage with `$denseRank` partitioned by `"$dept"` and sorted by `{ salary: -1 }`!
    - Q: Why is `{ $limit: 1 }` inside Challenge C's `$lookup` pipeline so important?
      A: If a power-user has 50,000 orders, standard `$lookup` would load all 50,000 into the `as` array (risking 16 MB overflow!) just to check `length === 0`; `$limit: 1` short-circuits immediately!
    - Q: What if we don't want `$lookup` at all for "users with no orders" at huge scale?
      A: Maintain an indexed `ordersCount: 0` (or `lastOrderAt: null`) field on `users` (Computed Pattern), turning the query into a 1ms `db.users.find({ ordersCount: 0 })`!

12. Mistakes to avoid:
    - Using `.sort({ salary: -1 }).skip(1).limit(1)` without deduplicating ties first.
    - Doing Challenge C with `$lookup` + `$unwind` (without `preserveNullAndEmptyArrays: true`), which drops the exact users who had no orders!

13. One-line answer:
    "Handle second-highest salary ties by `$group`ing on `salary` before `$sort`/`$skip: 1`/`$limit: 1`; use `$cond` inside `$sum` + post-`$group` `$match` for conditional grouping/HAVING; and use a `$limit: 1` `$lookup` + `{ $size: 0 }` match for users with no orders."
*/


// ============================================================================
// QUESTION 50: Slow query walkthrough: diagnose and fix using explain() and indexes (Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   The ultimate real-world debugging scenario: *"An endpoint `/api/orders?userId=u1&status=paid`
   is taking 4.2 seconds in production and timing out. Walk me through how you diagnose and fix it."*

3. What problem it solves:
   Provides a structured, step-by-step production playbook to diagnose slow MongoDB queries
   using the profiler, `explain("executionStats")`, ESR indexing, and projection/pagination fixes.

4. Explanation in simple English (5-Step Playbook):
   - **Step 1 (Confirm which query is slow)**:
     Check Atlas Performance Advisor / Slow Query Logs or `db.system.profile.find().sort({ millis: -1 })` / `db.currentOp()`.
   - **Step 2 (Inspect `explain("executionStats")`)**:
     Look for the 4 red flags:
     1) `stage: "COLLSCAN"` (no index used!).
     2) `stage: "SORT"` (blocking in-memory sort—risking 100 MB cap!).
     3) Huge `totalKeysExamined` vs tiny `nReturned` (bad index order or unanchored regex!).
     4) Huge `totalDocsExamined` + large `.skip(50000)`!
   - **Step 3 (Fix Root Causes)**:
     - Build an **ESR-ordered compound index** (`Equality -> Sort -> Range`).
     - Rewrite unanchored `/term/i` regex to `$text` / Atlas Search / anchored lowercase prefix.
     - Replace deep `.skip()` with **Cursor Pagination** (`_id` / `(createdAt, _id)`).
     - Add **projection** (or Covered Query + `.lean()` in Mongoose) to shrink network/RAM payload.
   - **Step 4 (Create Index Safely in Production)**:
     In MongoDB 4.2+, `createIndex()` runs non-blocking hybrid builds automatically, AND consider rolling or off-peak creation on massive clusters.
   - **Step 5 (Verify)**:
     Re-run `.explain("executionStats")` and confirm `IXSCAN`, `0` `SORT` stage, `totalDocsExamined === nReturned`, and drop any newly redundant old single-field indexes!

5. Sample data (`use prod_debug_db` — simulating a slow query case):
*/
const sampleSlowOrder = {
  _id: "ord500",
  userId: "u42",
  status: "paid",
  total: 250,
  createdAt: new Date("2026-04-01T15:00:00Z"),
  notes: "Large payload metadata...",
};

/*
6. Query / code (mongosh Step-by-Step Diagnosis & Fix Walkthrough):

   // --- mongosh (fresh database reproduction) ---
   use prod_debug_db;
   db.orders.insertMany([
     { _id: "ord500", userId: "u42", status: "paid", total: 250, createdAt: ISODate("2026-04-01T15:00:00Z"), notes: "..." },
     { _id: "ord501", userId: "u42", status: "pending", total: 90, createdAt: ISODate("2026-04-02T15:00:00Z"), notes: "..." },
     { _id: "ord502", userId: "u99", status: "paid", total: 600, createdAt: ISODate("2026-04-03T15:00:00Z"), notes: "..." }
   ]);

   // THE SLOW QUERY IN PRODUCTION:
   // Find paid orders for user `u42` with total >= 100, newest first, page 1 (20 items)
   // Step 1: Run explain("executionStats")
   db.orders
     .find({ userId: "u42", status: "paid", total: { $gte: 100 } })
     .sort({ createdAt: -1 })
     .limit(20)
     .explain("executionStats");
   // Diagnosis: `stage: "COLLSCAN"` + `stage: "SORT"`! Examined ALL docs in collection!

   // Step 2: WRONG FIX — Adding single index `{ userId: 1 }` or wrong-order `{ userId: 1, total: 1, createdAt: -1 }`!
   // (Still triggers `SORT` stage because `total` Range came before `createdAt` Sort!)

   // Step 3: RIGHT FIX — Build ESR Compound Index:
   // Equality (`userId`, `status`) -> Sort (`createdAt: -1`) -> Range (`total`)
   db.orders.createIndex({ userId: 1, status: 1, createdAt: -1, total: 1 });

   // Step 4: Add projection (exclude heavy `notes`!) and re-verify explain("executionStats")
   db.orders
     .find({ userId: "u42", status: "paid", total: { $gte: 100 } }, { _id: 1, total: 1, createdAt: 1 })
     .sort({ createdAt: -1 })
     .limit(20)
     .explain("executionStats");

7. Expected output:
   - Before fix: `COLLSCAN` + blocking `SORT`, `totalDocsExamined: 3` (millions in prod!), `executionTimeMillis` high.
   - After ESR index `{ userId: 1, status: 1, createdAt: -1, total: 1 }`:
     `winningPlan`: `LIMIT -> FETCH -> IXSCAN` (index `userId_1_status_1_createdAt_-1_total_1`),
     **NO `SORT` stage**, `totalKeysExamined: 1`, `totalDocsExamined: 1`, `nReturned: 1`!

8. How it works internally:
   - `userId` and `status` equality keys jump straight to the exact `(u42, paid)` B-tree slice.
   - `createdAt: -1` is already pre-sorted in that slice, so `.limit(20)` halts after scanning at most 20 qualifying `total >= 100` index entries.
   - Note: Adding `total: 1` in the index lets MongoDB check `total >= 100` directly on the **index key** before issuing a `FETCH` for full document data!

9. Edge cases and gotchas:
   - **Stale Query Plan Cache**: After adding a better index, MongoDB clears the Plan Cache for that collection automatically—though you can inspect/clear manually via `db.orders.getPlanCache().clear()` during testing.
   - **Check `rejectedPlans`**: In `explain("allPlansExecution")`, verify why a competing index won or lost!
   - **RAM Working Set Sizing**: If the collection + indexes exceed available server RAM, WiredTiger constantly pages data from disk—check `db.serverStatus().wiredTiger.cache` eviction metrics!

10. Performance notes:
    - If `userId` + `status` already returns only ~5 orders per user total, `{ userId: 1, status: 1, createdAt: -1 }` is even leaner than including `total: 1`, saving index RAM—always weigh index size vs selectivity!

11. Common follow-up questions:
    - Q: What if `explain()` shows `IXSCAN` IS used, yet the query is STILL slow (2 seconds)?
      A: Check three things: (1) `totalKeysExamined` is huge compared to `nReturned` (bad ESR order / range first / regex), (2) blocking `SORT` stage or huge `.skip(100000)`, or (3) WiredTiger cache eviction / disk I/O pressure fetching thousands of large documents!
    - Q: How do you safely add an index on a 500M-row production collection?
      A: MongoDB 4.2+ uses an optimized non-blocking hybrid index build (acquires brief locks only at start and finish); still monitor replica lag, disk space, and IOPS during off-peak hours.
    - Q: After adding `{ userId: 1, status: 1, createdAt: -1 }`, should you keep an older `{ userId: 1 }` index?
      A: Usually no—by the Leftmost-Prefix Rule, the new compound index already covers `{ userId: 1 }` queries, so dropping `{ userId: 1 }` saves RAM and speeds up writes!

12. Mistakes to avoid:
    - Guessing and adding random single-field indexes on every field instead of running `explain("executionStats")` first.
    - Ignoring `SORT` stages or deep `.skip()` offsets during slow-query diagnosis.

13. One-line answer:
    "Diagnose slow queries using `system.profile` and `explain('executionStats')` to spot `COLLSCAN`, blocking `SORT`s, high `keysExamined/nReturned` ratios, or deep `skip`s—then fix with an ESR compound index, cursor pagination, and lean projections."
*/

if (require.main === module) {
  console.log("25-interview-scenarios loaded:");
  const uniqueSalariesDesc = [...new Set(sampleEmployees.map((e) => e.salary))].sort((a, b) => b - a);
  console.log("Second highest salary (tie-safe):", uniqueSalariesDesc[1]);
  const orderedUserIds = new Set(sampleChallengeOrders.map((o) => o.userId));
  console.log("Users with no orders:", sampleChallengeUsers.filter((u) => !orderedUserIds.has(u._id)).map((u) => u.name));
  console.log("Slow order sample:", sampleSlowOrder._id);
}
