// ============================================================
// A. CONCEPT NAME: Promise.allSettled, Promise.race, and Promise.any
// ============================================================

/*
B. WHAT IS IT?
Besides `Promise.all`, JavaScript gives 3 other Promise combinators:
1. `Promise.allSettled(arr)`: Waits for ALL promises to finish (never rejects),
   returning `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.
2. `Promise.race(arr)`: Settles with the FIRST promise to finish (whether fulfilled
   OR rejected).
3. `Promise.any(arr)`: Resolves with the FIRST promise to FULFILL (ignores
   rejections unless ALL fail, throwing `AggregateError`).

C. WHY DO WE NEED IT?
- `allSettled`: Dashboard widgets where one failing shouldn't break the rest.
- `race`: Adding a timeout limit to a slow API request.
- `any`: Fetching from mirror servers and taking whichever succeeds first.

D. REAL-LIFE EXAMPLE
- `allSettled`: Waiting for all 3 friends to text back "yes" or "no".
- `race`: A 100m sprint—whoever crosses first wins (or trips first!).
- `any`: Ordering from 3 delivery apps and taking the first one that confirms.

E. SYNTAX
await Promise.allSettled([p1, p2]);
await Promise.race([fetchData(), timeout(3000)]);
await Promise.any([mirror1(), mirror2()]);
*/

// ============================================================
// F. EXAMPLES
// ============================================================

const okFast = new Promise((res) => setTimeout(() => res("Data A"), 15));
const failFirst = new Promise((_, rej) => setTimeout(() => rej(new Error("Down")), 5));
const okSlow = new Promise((res) => setTimeout(() => res("Data B"), 25));

async function runCombinators() {
  // 1. Promise.allSettled: get every outcome safely
  const settled = await Promise.allSettled([okFast, failFirst]);
  console.log("1. allSettled:", settled.map((r) => r.status)); // ['fulfilled', 'rejected']

  // 2. Promise.race: `failFirst` settles at 5ms -> race rejects!
  try {
    await Promise.race([okFast, failFirst]);
  } catch (err) {
    console.log("2. race rejected with first settled:", err.message);
  }

  // 3. Promise.any: skips `failFirst` (5ms) and resolves with `okFast` (15ms)!
  const firstWinner = await Promise.any([failFirst, okFast, okSlow]);
  console.log("3. any resolved with first success:", firstWinner);
}

runCombinators();

/*
G. STEP-BY-STEP EXECUTION
1. `allSettled` waits 15ms for both and returns status objects for each.
2. `race` finishes at 5ms because `failFirst` settled first (rejection wins the race).
3. `any` ignores `failFirst` at 5ms and waits until `okFast` fulfills at 15ms.

Expected Output:
1. allSettled: [ 'fulfilled', 'rejected' ]
2. race rejected with first settled: Down
3. any resolved with first success: Data A
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Using `Promise.race` when you wanted the first *successful* response—if
// one fails fast, `race` fails! Use `Promise.any` for "first success".

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - `allSettled`: Bulk emails/notifications or independent UI cards.
// - `race`: Request timeout wrapper (`Promise.race([fetch(url), timeout(5000)])`).
// - `any`: Redundant backup endpoints / CDNs.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// Comparison table to memorize:
// - `Promise.all`        -> Fails on 1st reject, waits for all fulfills.
// - `Promise.allSettled` -> Never rejects, waits for all to finish.
// - `Promise.race`       -> First settled (fulfill OR reject) wins.
// - `Promise.any`        -> First fulfilled wins; rejects with `AggregateError` if ALL fail.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - `allSettled` = full report of successes & failures.
// - `race` = fastest finish (success or error).
// - `any` = fastest success.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. What error type does `Promise.any([Promise.reject("a"), Promise.reject("b")])` throw?
//    (Answer: `AggregateError`)
// 2. Which combinator is best for enforcing a 5-second timeout on an API call?
