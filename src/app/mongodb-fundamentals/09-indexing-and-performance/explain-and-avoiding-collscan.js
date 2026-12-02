/**
 * ============================================================
 * 1. CONCEPT NAME
 * ============================================================
 * Using explain() and Avoiding COLLSCAN
 *
 * ============================================================
 * 2. WHAT IS IT?
 * ============================================================
 * `.explain("executionStats")` shows you the exact query plan MongoDB chose and how
 * much work it actually did—keys examined, documents examined, and execution time in ms!
 *
 * ============================================================
 * 3. WHY DO WE NEED IT?
 * ============================================================
 * Queries feel instant with 50 test documents on your laptop, then time out in
 * production with 500,000 documents. `explain()` proves whether your index is actually used!
 *
 * ============================================================
 * 4. WHAT PROBLEM DOES IT SOLVE?
 * ============================================================
 * Exposes hidden full-collection scans (`COLLSCAN`), expensive in-memory sorts (`SORT`),
 * and inefficient indexes (reading 100,000 docs to return 10).
 *
 * ============================================================
 * 5. SIMPLE REAL-LIFE ANALOGY
 * ============================================================
 * Reading an X-ray before prescribing medicine: `explain()` shows whether the query engine
 * scanned the whole warehouse (`COLLSCAN`) or walked straight to Aisle B (`IXSCAN`).
 *
 * ============================================================
 * 6. SYNTAX
 * ============================================================
 * // mongosh:
 * db.orders.find({ userId: "u1", status: "paid" }).explain("executionStats");
 *
 * // Node.js driver:
 * const stats = await db.collection("orders")
 *   .find({ userId: "u1" })
 *   .explain("executionStats");
 *
 * // Key fields to inspect in stats.executionStats:
 * // - winningPlan.stage: "IXSCAN" (good!) vs "COLLSCAN" (bad!)
 * // - nReturned: documents returned
 * // - totalDocsExamined: should be close to nReturned!
 * // - totalKeysExamined: index entries checked
 */

// ============================================================
// 7. PRACTICAL EXAMPLES (Interpreting explain() Reports)
// ============================================================
const badExplainReport = {
  queryPlanner: { winningPlan: { stage: "COLLSCAN" } },
  executionStats: {
    nReturned: 5,
    totalKeysExamined: 0,
    totalDocsExamined: 500000,
    executionTimeMillis: 420,
  },
};

const goodExplainReport = {
  queryPlanner: {
    winningPlan: { stage: "FETCH", inputStage: { stage: "IXSCAN", indexName: "userId_1_status_1" } },
  },
  executionStats: {
    nReturned: 5,
    totalKeysExamined: 5,
    totalDocsExamined: 5,
    executionTimeMillis: 1,
  },
};

const coveredExplainReport = {
  queryPlanner: {
    winningPlan: { stage: "PROJECTION_COVERED", inputStage: { stage: "IXSCAN", indexName: "email_1" } },
  },
  executionStats: {
    nReturned: 1,
    totalKeysExamined: 1,
    totalDocsExamined: 0, // ZERO disk document reads!
    executionTimeMillis: 0,
  },
};

function diagnoseExplain(name, report) {
  const s = report.executionStats;
  const plan = JSON.stringify(report.queryPlanner.winningPlan);
  const ratio = s.nReturned > 0 ? s.totalDocsExamined / s.nReturned : s.totalDocsExamined;
  console.log(`\n[${name}]`);
  console.log(`- Uses IXSCAN? ${plan.includes("IXSCAN")} | Has COLLSCAN? ${plan.includes("COLLSCAN")}`);
  console.log(`- Returned: ${s.nReturned} | Docs Examined: ${s.totalDocsExamined} | Time: ${s.executionTimeMillis}ms`);
  if (s.totalDocsExamined === 0 && s.nReturned > 0) {
    console.log("- Status: EXCELLENT (Covered query — 0 documents read from disk!)");
  } else if (plan.includes("COLLSCAN") || ratio > 10) {
    console.log("- Status: SLOW! Add/fix an index so totalDocsExamined ≈ nReturned.");
  } else {
    console.log("- Status: HEALTHY (1:1 index selectivity).");
  }
}

diagnoseExplain("Unindexed Query", badExplainReport);
diagnoseExplain("Indexed Query", goodExplainReport);
diagnoseExplain("Covered Query (find({email},{email:1,_id:0}))", coveredExplainReport);

/*
 * ============================================================
 * 8. STEP-BY-STEP CODE EXPLANATION
 * ============================================================
 * 1. `badExplainReport` examined 500,000 docs to return 5 (`COLLSCAN`, 420ms) — huge red flag.
 * 2. `goodExplainReport` examined 5 keys and 5 docs to return 5 (`IXSCAN`, 1ms) — ideal!
 * 3. `coveredExplainReport` needed ONLY the indexed field (`email: 1, _id: 0`), so
 *    `totalDocsExamined === 0` (answered completely from the index in RAM!).
 *
 * ============================================================
 * 9. EXPECTED OUTPUT
 * ============================================================
 * [Unindexed Query] ... Has COLLSCAN? true ... Status: SLOW!
 * [Indexed Query] ... Uses IXSCAN? true ... Status: HEALTHY (1:1 index selectivity).
 * [Covered Query] ... Docs Examined: 0 ... Status: EXCELLENT (Covered query)
 *
 * ============================================================
 * 10. REAL-WORLD USAGE
 * ============================================================
 * - Always run `.explain("executionStats")` in `mongosh` or Compass before shipping a new endpoint query.
 * - Look for `SORT` stages in `winningPlan` (in-memory sort) -> fix by adding the sort field to the index!
 *
 * ============================================================
 * 11. COMMON MISTAKES
 * ============================================================
 * - Running `.explain()` without `"executionStats"`—default mode only guesses plans and doesn't
 *   show `totalDocsExamined` or actual ms timing!
 * - Writing `$regex: /term/i` (no `^`) or `$where` -> forces `COLLSCAN` even if indexed!
 *
 * ============================================================
 * 12. INTERVIEW POINTS
 * ============================================================
 * - Q: What metrics do you look at in `explain("executionStats")`?
 *   A: Check `COLLSCAN` vs `IXSCAN`, compare `totalDocsExamined` vs `nReturned` (aim for ~1:1),
 *      check `executionTimeMillis`, and check for an in-memory `SORT` stage.
 * - Q: What is a Covered Query?
 *   A: A query whose filter AND projection (`_id: 0` if `_id` isn't in the index) are satisfied
 *      entirely by an index, resulting in `totalDocsExamined: 0`.
 *
 * ============================================================
 * 13. QUICK REVISION
 * ============================================================
 * - `COLLSCAN` = slow full collection scan; `IXSCAN` = fast index scan.
 * - Healthy goal: `totalDocsExamined ≈ nReturned`, zero in-memory `SORT`.
 * - Covered query: `totalDocsExamined === 0`.
 *
 * ============================================================
 * 14. PRACTICE EXERCISES
 * ============================================================
 * 1. If `explain()` shows `totalKeysExamined: 80000`, `totalDocsExamined: 80000`, `nReturned: 5`,
 *    what happened? (Hint: low-selectivity first key in index or post-filter/unindexed sort!)
 */
