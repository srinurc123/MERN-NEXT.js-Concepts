// ============================================================
// INTERVIEW PREPARATION: 11 - Asynchronous JavaScript
// ============================================================

/*
Q1. What is the difference between Promises and `async/await`?
- Difficulty: Easy
- What interviewer expects: `async/await` is built ON TOP of Promises, cleaner readability & `try/catch`.
- Common Mistake: Saying "`async/await` replaces Promises so you don't need Promises anymore" (you still need `Promise.all`!).
- Speakable Answer: "`async/await` is syntactic sugar built on top of Promises. An `async` function always returns a Promise, and `await` pauses that function until the Promise settles—letting us write flat code with `try/catch` instead of `.then/.catch` chains. We still use `Promise.all` with `async/await` for parallel calls."
*/

/*
Q2. Compare `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`.
- Difficulty: Medium
- What interviewer expects: Exact settle/fail behavior + real use cases for each.
- Common Mistake: Mixing up `race` (first settled, even error) with `any` (first fulfilled).
- Speakable Answer: "`Promise.all` runs promises in parallel and fails fast if any rejects. `Promise.allSettled` waits for all of them and returns each status (`fulfilled` or `rejected`). `Promise.race` settles with whichever finishes first—great for timeouts. `Promise.any` resolves with the first *successful* promise and only rejects with `AggregateError` if all fail."
*/
Promise.allSettled([Promise.resolve("ok"), Promise.reject("fail")]).then((r) =>
  console.log("Q2 allSettled statuses:", r.map((x) => x.status))
);

/*
Q3. What is the sequential `await` performance trap and how do you avoid it?
- Difficulty: Medium
- What interviewer expects: Independent requests awaited back-to-back vs `Promise.all`.
- Speakable Answer: "If two independent API calls take 1 second each and you `await` them one after the other, it takes 2 seconds. Instead, start both and pass them to `await Promise.all([fetchA(), fetchB()])` so they run concurrently in 1 second."
*/

/*
Q4. Why doesn't `fetch()` throw an error on HTTP 404 or 500, and how do you cancel `fetch`?
- Difficulty: Medium
- What interviewer expects: `response.ok` check + `AbortController`.
- Common Mistake: Assuming `.catch()` catches HTTP 404 responses from `fetch`.
- Speakable Answer: "`fetch()` only rejects on network failures or aborts—an HTTP 404 or 500 still resolves, so we must check `if (!res.ok) throw new Error(...)`. To cancel an in-flight request—like in a React `useEffect` cleanup or search bar—we pass `controller.signal` from `new AbortController()` and call `controller.abort()`."
*/
