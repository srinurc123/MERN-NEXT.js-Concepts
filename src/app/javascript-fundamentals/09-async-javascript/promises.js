// ============================================================
// A. CONCEPT NAME: Promises & Promise Combinators
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
A `Promise` represents the eventual result of an asynchronous operation.
It has 3 states:
1. `pending`: Initial state (still waiting).
2. `fulfilled`: Completed successfully (`resolve(value)` -> triggers `.then()`).
3. `rejected`: Failed (`reject(error)` -> triggers `.catch()`).
Once settled (fulfilled or rejected), a Promise is **immutable** (never changes again).

Combinators for running multiple Promises in parallel:
- `Promise.all([...])`: Waits for ALL to fulfill; **rejects immediately** if ANY one rejects.
- `Promise.allSettled([...])`: Waits for ALL to settle; never rejects (returns `{ status, value/reason }`).
- `Promise.race([...])`: Settles as soon as the **FIRST** promise settles (win or fail).
- `Promise.any([...])`: Resolves with the **FIRST fulfilled** promise (ignores rejections unless ALL fail).
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Replaces deeply nested "Callback Hell" with flat `.then().catch()` chains.
- Enables clean parallel API requests (`Promise.all`) instead of slow sequential waits.
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Ordering food online gives you an order receipt (**Promise**):
- While cooking -> `pending`.
- Delivered -> `fulfilled` (`.then` eat!).
- Out of stock -> `rejected` (`.catch` order elsewhere!).
- Regardless of outcome -> `.finally` clean up the table!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
const p = new Promise((resolve, reject) => {
  ok ? resolve(data) : reject(new Error("Failed"));
});

p.then((data) => transform(data))
 .catch((err) => handleError(err))
 .finally(() => stopSpinner());
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Helper returning a fast simulated async Promise
const mockRequest = (name, ms, shouldFail = false) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      shouldFail ? reject(new Error(`${name} failed`)) : resolve(`${name} ok`);
    }, ms);
  });

// Example 1 (Simple): Promise chaining + .catch + .finally
console.log("--- Example 1 & 2 (Async outputs follow) ---");
Promise.resolve(10)
  .then((n) => n * 2)                  // returns 20 wrapped in Promise
  .then((n) => n + 5)                  // 25
  .then((n) => console.log("Example 1 chain result:", n))
  .catch((err) => console.error(err.message))
  .finally(() => console.log("Example 1 finally: cleanup done"));

// Example 2 (Practical): Promise.all vs Promise.allSettled vs Promise.race
async function runCombinators() {
  const p1 = mockRequest("UserAPI", 20);
  const p2 = mockRequest("StatsAPI", 30, true); // fails!
  const p3 = mockRequest("PostsAPI", 10);

  // 1. Promise.all fails fast when StatsAPI rejects
  try {
    await Promise.all([p1, p2]);
  } catch (err) {
    console.log("Promise.all failed fast:", err.message);
  }

  // 2. Promise.allSettled gives every result without crashing
  const settled = await Promise.allSettled([p1, p2, p3]);
  console.log(
    "Promise.allSettled statuses:",
    settled.map((r) => (r.status === "fulfilled" ? r.value : r.reason.message))
  );

  // 3. Promise.race returns whichever finishes first (PostsAPI at 10ms)
  const fastest = await Promise.race([p1, p3]);
  console.log("Promise.race winner:", fastest);
}
runCombinators();

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1 chain)
// ============================================================
1. `Promise.resolve(10)` creates a fulfilled Promise with value `10`.
2. First `.then` receives `10`, returns `20` (automatically wrapped in a Promise).
3. Second `.then` receives `20`, returns `25`.
4. Third `.then` logs `"Example 1 chain result: 25"`.
5. `.catch` is skipped (no error), `.finally` runs last.

Expected Output:
--- Example 1 & 2 (Async outputs follow) ---
Example 1 chain result: 25
Example 1 finally: cleanup done
Promise.race winner: PostsAPI ok
Promise.all failed fast: StatsAPI failed
Promise.allSettled statuses: [ 'UserAPI ok', 'StatsAPI failed', 'PostsAPI ok' ]
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// 1. Forgetting `return` inside `.then()` breaks chaining (next `.then` gets `undefined`)!
// 2. Nesting `.then()` inside `.then()` instead of returning the inner promise (recreates callback hell).
// 3. Passing `Promise.all` when partial failure is okay -> use `Promise.allSettled` for dashboards!

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- `Promise.all`: Dependent parallel calls where ALL must succeed (page won't work without all).
- `Promise.allSettled`: Independent widgets/notifications where partial results are fine.
- `Promise.race`: Implementing a request timeout (`Promise.race([fetch(url), timeout(5000)])`).
- `Promise.any`: Fetching from mirror CDNs — take the first successful response!
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Compare all 4 combinators:
   - `all`: rejects on 1st reject.
   - `allSettled`: waits for all, never rejects.
   - `race`: settles on 1st settle (fulfilled OR rejected).
   - `any`: resolves on 1st fulfill; rejects with `AggregateError` only if ALL reject.
2. Once `resolve()` or `reject()` is called, later `resolve()`/`reject()` calls are ignored.
3. `.finally(cb)` receives NO arguments and passes through the previous value/error unchanged.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- Promise states: `pending` -> `fulfilled` or `rejected` (irreversible).
- Always `return` inside `.then()` to pass data down the chain, and end with `.catch()`.
- `all` (fail-fast), `allSettled` (all outcomes), `race` (fastest settle), `any` (fastest success).
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Implement `delay(ms)` returning a Promise that resolves after `ms` milliseconds.
    Hint: `const delay = (ms) => new Promise((res) => setTimeout(res, ms));`.

Q2. How do you add a 2-second timeout to any Promise `p`?
    Hint: `Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Timeout")), 2000))])`.
*/
