/*
===============================================================================
  FILE: 08-explain-and-performance.js
  TOPICS: explain(), COLLSCAN vs IXSCAN, Covered Queries, Database Profiler
  QUESTIONS:
   15. Using explain(): COLLSCAN vs IXSCAN
   16. Query optimization, covered queries and the slow query profiler
===============================================================================
*/

// ============================================================================
// QUESTION 15: Using explain(): COLLSCAN vs IXSCAN (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests practical debugging skills: reading MongoDB's execution plan (`explain("executionStats")`)
   to diagnose slow queries instead of guessing.

3. What problem it solves:
   Proves whether a query actually used an index (`IXSCAN`) or silently scanned the entire
   collection (`COLLSCAN`), and reveals how many index keys vs documents were examined.

4. Explanation in simple English:
   - Run `.explain("executionStats")` on `.find(...)` or `.aggregate(...)`.
   - **3 Verbosity Modes**:
     1) `"queryPlanner"` (default): shows winning & rejected plans without running the query.
     2) `"executionStats"`: actually runs the winning plan and prints exact timing & counts!
     3) `"allPlansExecution"`: runs ALL candidate index plans briefly to show why the winner won.
   - **Key Metrics to read in `executionStats`**:
     - `stage`: **`COLLSCAN`** (bad—read every document in collection!) vs **`IXSCAN`** (good—used B-tree index!) + **`FETCH`** (went to disk/WiredTiger to load full doc).
     - `executionTimeMillis`: total time taken.
     - `totalKeysExamined` vs `totalDocsExamined` vs `nReturned`:
       Ideally, `totalKeysExamined ≈ totalDocsExamined ≈ nReturned`!

5. Sample data (`use perf_db`):
*/
const sampleLogs = [
  { _id: "l1", service: "auth", level: "error", code: 500 },
  { _id: "l2", service: "auth", level: "info", code: 200 },
  { _id: "l3", service: "billing", level: "error", code: 502 },
  { _id: "l4", service: "auth", level: "error", code: 401 },
];

/*
6. Query / code (mongosh + Node.js driver + Interpreting Bad vs Good Explain):

   // --- mongosh (fresh database setup) ---
   use perf_db;
   db.logs.insertMany([
     { _id: "l1", service: "auth", level: "error", code: 500 },
     { _id: "l2", service: "auth", level: "info", code: 200 },
     { _id: "l3", service: "billing", level: "error", code: 502 },
     { _id: "l4", service: "auth", level: "error", code: 401 }
   ]);

   // BEFORE INDEX (WRONG/SLOW): Produces stage: "COLLSCAN", totalDocsExamined: 4, nReturned: 2
   db.logs.find({ service: "auth", level: "error" }).explain("executionStats");

   // Create compound index matching query filter
   db.logs.createIndex({ service: 1, level: 1 });

   // AFTER INDEX (FAST): Produces IXSCAN -> FETCH, totalKeysExamined: 2, totalDocsExamined: 2, nReturned: 2!
   db.logs.find({ service: "auth", level: "error" }).explain("executionStats");

   // --- Node.js (`mongodb` driver) equivalent ---
   // const stats = await db.collection("logs")
   //   .find({ service: "auth", level: "error" })
   //   .explain("executionStats");
   // console.log(stats.executionStats.nReturned, stats.executionStats.totalDocsExamined);

7. Expected output (key fields from `explain("executionStats")`):
   - Before index:
     `winningPlan.stage: "COLLSCAN"`, `nReturned: 2`, `totalKeysExamined: 0`, `totalDocsExamined: 4`.
   - After index `{ service: 1, level: 1 }`:
     `winningPlan.stage: "FETCH"`, `inputStage.stage: "IXSCAN"`, `indexName: "service_1_level_1"`,
     `nReturned: 2`, `totalKeysExamined: 2`, `totalDocsExamined: 2`.

8. How it works internally:
   - MongoDB's **Query Optimizer** generates candidate plans from available indexes, races them in a brief trial period,
     caches the winning plan in the **Plan Cache** for that query shape, and re-evaluates only when data/indexes change significantly.

9. Edge cases and gotchas:
   - **High `totalKeysExamined` with low `nReturned`**: happens when an index is poorly ordered (e.g., querying only the 2nd field, or using unanchored regex `/auth/i`), causing an index scan over almost all keys!
   - **Tiny collections**: on 4 docs, `COLLSCAN` takes <1ms anyway, so always benchmark with realistic data volumes or inspect `winningPlan.stage`!
   - **`COLLSCAN` is occasionally fine**: e.g., reading >50% of a small collection in an analytical batch job where scanning sequentially is faster than jumping via an index.

10. Performance notes:
    - Aim for `totalDocsExamined === nReturned` (and `0` `SORT` stages in `winningPlan`).
    - SQL comparison: `EXPLAIN ANALYZE SELECT * FROM logs WHERE service = 'auth' AND level = 'error';` (Seq Scan vs Index Scan).

11. Common follow-up questions:
    - Q: What does `totalKeysExamined: 50000, totalDocsExamined: 50000, nReturned: 3` tell you?
      A: The index matched 50,000 broad keys (e.g., only `service` was indexed, or range came before equality) and had to fetch 50,000 full docs just to keep 3—you need a tighter compound index!
    - Q: What is a `FETCH` stage?
      A: After `IXSCAN` finds matching `_id` pointers in the index, `FETCH` loads the actual full documents from WiredTiger collection storage (unless the query is *covered*!).
    - Q: How do you inspect explain output for an aggregation pipeline?
      A: `db.logs.explain("executionStats").aggregate([...])` (or `db.logs.aggregate([...], { explain: true })`).

12. Mistakes to avoid:
    - Calling `.explain()` without `"executionStats"`, which only prints the theoretical `queryPlanner` and omits `nReturned` and `totalDocsExamined`!
    - Assuming `IXSCAN` alone means a query is fast without checking `totalKeysExamined / nReturned` ratio.

13. One-line answer:
    "`explain('executionStats')` reveals whether a query does a slow full-collection `COLLSCAN` or an indexed `IXSCAN`, letting you verify index usage and compare `totalKeysExamined`, `totalDocsExamined`, and `nReturned`."
*/


// ============================================================================
// QUESTION 16: Query optimization, covered queries and the slow query profiler (Medium / Hard)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests peak MongoDB read optimization: **Covered Queries** (0 disk document fetches!),
   and how you proactively catch slow queries in production via the **Database Profiler** / Atlas Performance Advisor.

3. What problem it solves:
   Serves high-QPS endpoints (like autocomplete, ID lookups, dashboard counters) directly
   from RAM indexes without touching WiredTiger collection pages, and catches regressions early.

4. Explanation in simple English:
   - **Covered Query**: A query answered **100% from the index** without fetching ANY documents from the collection (`totalDocsExamined === 0`, NO `FETCH` stage!).
     **2 strict rules for a Covered Query**:
     1) Every field in the **filter** AND **sort** AND **projection** is inside the index.
     2) You MUST explicitly exclude `_id` (`{ _id: 0 }`) unless `_id` itself is part of that index!
   - **Slow Query Profiler (`db.setProfilingLevel`)**:
     - Level `0`: Off (default).
     - Level `1`: Logs queries slower than `slowms` (default 100ms) into `db.system.profile` (a 1 MB capped collection!).
     - Level `2`: Logs ALL operations (use briefly in debugging only—adds overhead!).

5. Sample data (`use perf_db`):
*/
const sampleCustomers = [
  { _id: "c1", email: "a@test.com", plan: "pro", name: "Aarav", secretNotes: "internal" },
  { _id: "c2", email: "b@test.com", plan: "free", name: "Priya", secretNotes: "internal" },
  { _id: "c3", email: "c@test.com", plan: "pro", name: "Rohan", secretNotes: "internal" },
];

/*
6. Query / code (mongosh + Covered Query Wrong vs Right + Profiler commands):

   // --- mongosh (fresh database setup) ---
   use perf_db;
   db.customers.insertMany([
     { _id: "c1", email: "a@test.com", plan: "pro", name: "Aarav", secretNotes: "internal" },
     { _id: "c2", email: "b@test.com", plan: "free", name: "Priya", secretNotes: "internal" },
     { _id: "c3", email: "c@test.com", plan: "pro", name: "Rohan", secretNotes: "internal" }
   ]);

   // Create index covering filter (`plan`) + projected fields (`email`, `name`)
   db.customers.createIndex({ plan: 1, email: 1, name: 1 });

   // WRONG WAY (NOT covered!): Forgot `_id: 0`, so MongoDB MUST `FETCH` full docs just to read `_id`!
   db.customers.find({ plan: "pro" }, { email: 1, name: 1 }).explain("executionStats");
   // -> totalDocsExamined: 2 (IXSCAN + FETCH)

   // RIGHT WAY (COVERED QUERY!): Exclude `_id: 0`, all queried/projected fields are in the index!
   db.customers.find({ plan: "pro" }, { email: 1, name: 1, _id: 0 }).explain("executionStats");
   // -> totalDocsExamined: 0! (PROJECTION_COVERED -> IXSCAN only!)

   // Enable Slow Query Profiler (> 50ms) and inspect slowest queries
   db.setProfilingLevel(1, { slowms: 50 });
   db.system.profile.find().sort({ millis: -1 }).limit(5);
   // Turn profiler back off or back to default when done if desired: db.setProfilingLevel(0);

   // --- Node.js (`mongodb` driver) equivalent ---
   // const proEmails = await db.collection("customers")
   //   .find({ plan: "pro" }, { projection: { email: 1, name: 1, _id: 0 } })
   //   .toArray();

7. Expected output:
   - Covered query returns: `[ { email: "a@test.com", name: "Aarav" }, { email: "c@test.com", name: "Rohan" } ]`
   - Explain output for covered query: `winningPlan.stage: "PROJECTION_COVERED"`, `inputStage.stage: "IXSCAN"`, **`totalDocsExamined: 0`**, `totalKeysExamined: 2`, `nReturned: 2`!

8. How it works internally:
   - Because B-Tree index leaf nodes store `[plan, email, name]` directly in RAM, `PROJECTION_COVERED` builds the response straight from the index entry and skips the `FETCH` stage completely!
   - The Database Profiler writes slow-operation metadata (`op`, `ns`, `command`, `planSummary`, `millis`, `keysExamined`, `docsExamined`) into `system.profile` so you can spot `COLLSCAN` or missing indexes immediately.

9. Edge cases and gotchas:
   - **Covered Query fails on**:
     1) Forgetting `_id: 0` (when `_id` isn't in the compound index).
     2) Arrays/Multikey indexes (if an indexed field is an array, MongoDB cannot cover projections on that array field without fetching the doc!).
     3) Embedded dot-notation projections in certain older patterns or returning nested subdocuments directly.
   - **Profiler Level 2 in production**: logging every read/write on a busy cluster consumes disk I/O and CPU—stick to Level 1 with an appropriate `slowms` (e.g., `50`–`100ms`) or `sampleRate`!

10. Performance notes:
    - Covered queries are the fastest possible read path in MongoDB (`0` collection disk reads).
    - Also optimize queries by: projecting only needed fields, putting `$match` early in aggregations, using cursor pagination instead of deep `skip()`, and avoiding leading-wildcard regexes.
    - SQL comparison: Covering Index / Index-Only Scan (`CREATE INDEX idx ON customers (plan) INCLUDE (email, name);` in PostgreSQL).

11. Common follow-up questions:
    - Q: Why did adding `_id: 0` suddenly drop `totalDocsExamined` from `1000` to `0`?
      A: Because `_id` wasn't inside `{ plan: 1, email: 1, name: 1 }`; since `_id` is projected by default, MongoDB had to fetch every document just to retrieve `_id`!
    - Q: Can a covered query work on a sharded collection?
      A: Yes, provided the **shard key** is also included in the index/query as needed, or `_id` isn't required for deduplication in scatter-gather!
    - Q: What else besides `system.profile` shows live slow queries right now?
      A: `db.currentOp({ active: true, secs_running: { $gt: 2 } })` shows currently running long queries (which you can terminate via `db.killOp(opId)`).

12. Mistakes to avoid:
    - Claiming a query is "covered" without passing `_id: 0` in the projection.
    - Leaving `db.setProfilingLevel(2)` turned on permanently in production.

13. One-line answer:
    "A covered query satisfies filters, sorts, and projections entirely from an index (`totalDocsExamined: 0`, requiring `_id: 0`), while the Database Profiler (`setProfilingLevel(1, { slowms })`) captures slow queries in `system.profile` for optimization."
*/

if (require.main === module) {
  console.log("08-explain-and-performance loaded:");
  console.log(
    "Covered projection simulation:",
    sampleCustomers.filter((c) => c.plan === "pro").map(({ email, name }) => ({ email, name }))
  );
}
