// ============================================================
// NODE.JS INTERVIEW PREP: 07 - Asynchronous Node.js
// ============================================================

/*
Q1. Compare Callbacks vs Promises vs `async/await` in Node.js.
- Difficulty: Easy
- What interviewer expects: Error-first callbacks -> flat Promises -> clean `async/await` + `try/catch`.
- Short Interview Answer: "Callbacks use the `(err, data)` convention and easily lead to nested callback hell with repeated error checks. Promises flatten chains with `.then()` and centralized `.catch()`. `async/await` builds on Promises so async operations read synchronously and handle errors cleanly with `try/catch/finally`."
*/

/*
Q2. Compare `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`.
- Difficulty: Medium
- What interviewer expects: Exact fail-fast vs full-report vs first-settled vs first-fulfilled behavior.
- Short Interview Answer: "`Promise.all` runs tasks in parallel and fails fast if any rejects. `Promise.allSettled` waits for all and returns `{ status, value|reason }` for each. `Promise.race` settles with whichever finishes first (even an error, useful for timeouts). `Promise.any` resolves with the first successful result and throws `AggregateError` only if all fail."
*/

/*
Q3. Why should you avoid `await` inside `.forEach()`, and how do you handle loops properly?
- Difficulty: Medium
- What interviewer expects: `forEach` ignores Promises -> use `for...of` (sequential) or `Promise.all(arr.map(...))` (parallel).
- Short Interview Answer: "`Array.prototype.forEach` doesn't await returned Promises, so code after `.forEach()` runs before async work finishes. Use `for...of` when steps must run sequentially, or `await Promise.all(items.map(...))` when tasks can run in parallel."
*/
async function parallelDemo() {
  const results = await Promise.all([1, 2, 3].map(async (n) => n * 10));
  console.log("Q3 parallel map:", results);
}
parallelDemo();
