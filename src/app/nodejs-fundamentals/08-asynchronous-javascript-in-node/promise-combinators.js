// ============================================================
// 1. CONCEPT NAME: Promise Combinators (`all`, `allSettled`, `race`, `any`)
// ============================================================

/*
2. WHAT IS IT?
Four built-in static methods for coordinating multiple Promises:
1. `Promise.all(arr)`: Waits for ALL to fulfill; **fails fast** if ANY rejects.
2. `Promise.allSettled(arr)`: Waits for ALL to finish (never rejects); gives `{ status, value|reason }` for each.
3. `Promise.race(arr)`: Settles with the FIRST to settle (fulfilled OR rejected).
4. `Promise.any(arr)`: Resolves with the FIRST to **fulfill** (ignores rejections unless ALL fail -> `AggregateError`).

3. WHY DO WE NEED IT?
Different Node.js tasks need different rules: strict all-or-nothing (`all`),
partial error reporting (`allSettled`), timeouts (`race`), or backup mirrors (`any`).

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates manual counter flags when coordinating multiple async operations.

5. SIMPLE REAL-LIFE ANALOGY
- `all`: Group project—everyone must pass or the whole group fails.
- `allSettled`: Exam report card—shows pass/fail for every single subject.
- `race`: 100m dash—whoever crosses first wins (or disqualifies first!).
- `any`: Calling 3 taxis—you take the first one that accepts your ride.

6. BASIC SYNTAX
await Promise.all([p1, p2]);
await Promise.allSettled([p1, p2]);
await Promise.race([work(), timeout(2000)]);
await Promise.any([mirror1(), mirror2()]);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");

async function runCombinatorsDemo() {
  const existing = __filename;
  const missing = path.join(__dirname, "does-not-exist.txt");

  // 1. Promise.all -> fails fast because `missing` rejects!
  try {
    await Promise.all([fsp.stat(existing), fsp.stat(missing)]);
  } catch (err) {
    console.log("1. Promise.all failed fast:", err.code);
  }

  // 2. Promise.allSettled -> reports BOTH outcomes safely!
  const report = await Promise.allSettled([fsp.stat(existing), fsp.stat(missing)]);
  console.log("2. Promise.allSettled:", report.map((r) => r.status));

  // 3. Promise.race -> enforcing a timeout on a slow task
  const slowTask = delay(50, "Slow result");
  const timeoutGuard = delay(10).then(() => { throw new Error("Timed out after 10ms"); });
  try {
    await Promise.race([slowTask, timeoutGuard]);
  } catch (err) {
    console.log("3. Promise.race timeout:", err.message);
  }

  // 4. Promise.any -> picks first SUCCESS even though `missing` failed first!
  const firstFile = await Promise.any([
    fsp.readFile(missing, "utf8"),
    fsp.readFile(existing, "utf8"),
  ]);
  console.log("4. Promise.any succeeded with bytes:", firstFile.length);
}

runCombinatorsDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `Promise.all` aborts immediately when `fsp.stat(missing)` rejects with `ENOENT`.
- `Promise.allSettled` returns `["fulfilled", "rejected"]` without throwing.
- `Promise.race` hits `timeoutGuard` at 10ms and rejects before `slowTask` finishes.
- `Promise.any` skips the rejected `missing` read and resolves with `existing`.

9. EXPECTED OUTPUT
1. Promise.all failed fast: ENOENT
2. Promise.allSettled: [ 'fulfilled', 'rejected' ]
3. Promise.race timeout: Timed out after 10ms
4. Promise.any succeeded with bytes: <N>

10. HOW NODE.JS EXECUTES THIS
All input promises run concurrently; each combinator attaches internal reactions
and settles according to its rule.

11. COMMON MISTAKES
- Mistake: Using `Promise.race` for fallback mirrors—if mirror 1 fails fast (500 error),
  `race` rejects instead of waiting for mirror 2! Use `Promise.any` for fallbacks!

12. WHEN TO USE IT IN REAL PROJECTS
- `all`: All required startup checks/files.
- `allSettled`: Bulk file/email jobs where partial success is okay.
- `race`: Timeouts around slow operations.
- `any`: Redundant backup sources.

13. IMPORTANT INTERVIEW POINTS
1. Compare all 4 combinators (`all`, `allSettled`, `race`, `any`) clearly.
2. What error does `Promise.any` throw if ALL promises reject? `AggregateError`.

14. QUICK REVISION NOTES
- `all` = all must succeed (fail fast).
- `allSettled` = wait for all, get status objects.
- `race` = first settled (success or error).
- `any` = first success (`AggregateError` if all fail).

15. PRACTICE EXERCISES
1. Pass two rejecting promises to `Promise.any` inside `try/catch` and log `err.name` and `err.errors.length`.
2. Build a `withTimeout(promise, ms)` helper using `Promise.race`.
*/
