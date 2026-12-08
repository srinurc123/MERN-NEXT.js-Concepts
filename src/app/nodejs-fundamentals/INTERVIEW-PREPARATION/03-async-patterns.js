/**
 * File: 03-async-patterns.js
 * Topics Covered: Callbacks, Callback Hell, Promises, async/await, util.promisify, Combinators
 * Node.js Version: Node.js 18+ (Promise.any added in Node 15.0.0; util.promisify in Node 8+)
 *
 * Questions in this file:
 * (5) Callbacks, callback hell, Promises and async/await, and how to convert between them
 * (6) Promise.all, allSettled, race and any, and error handling in async code
 */

"use strict";

const util = require("node:util");

// ============================================================================
// QUESTION 5: Callbacks, callback hell, Promises and async/await, and how to convert between them (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Callbacks, callback hell, Promises and async/await, and how to convert between them (Easy)

2. Why interviewers ask this
   Legacy Node APIs and older packages use error-first callbacks `(err, data) => {}`, while modern code
   uses Promises and `async/await`. You must know how they work, why callbacks fall into nesting hell,
   and how to bridge callback and Promise APIs cleanly.

3. What problem it solves
   Converts deeply nested, brittle callback pyramids (where errors must be checked manually at every
   level) into flat, readable asynchronous code with centralized `try/catch` error handling.

4. Explanation in simple English
   Step 1: Error-first callback convention: callback always receives `(err, result)`. If `err` is
           truthy, handle failure; otherwise use `result`.
   Step 2: Callback hell happens when Step B depends on Step A, Step C on Step B, etc., creating a
           "pyramid of doom" and fragmented error checks.
   Step 3: A Promise represents an eventual value in one of 3 states: `pending`, `fulfilled`, or `rejected`.
   Step 4: `async/await` is syntactic sugar over Promises that lets async flows read like sync code.
   Step 5: Convert callbacks -> Promises via `new Promise(...)` or `util.promisify(fn)`. Convert
           Promises -> callbacks via `.then(res => cb(null, res)).catch(err => cb(err))` or `util.callbackify`.

5. Code: a complete working example with line-by-line comments
   - Wrong way (callback hell) vs Right way (async/await + promisify/callbackify).
*/

// Simulated legacy error-first callback function
function fetchUserCallback(id, cb) {
  setTimeout(() => {
    if (id <= 0) return cb(new Error("Invalid user id"));
    cb(null, { id, name: "Asha" });
  }, 10);
}

function fetchOrdersCallback(userId, cb) {
  setTimeout(() => cb(null, [`Order-for-${userId}-#1`]), 10);
}

// WRONG WAY: Nested callback hell with duplicated error checks
function loadDataWrongWay(userId, done) {
  fetchUserCallback(userId, (err, user) => {
    if (err) return done(err);
    fetchOrdersCallback(user.id, (err2, orders) => {
      if (err2) return done(err2);
      done(null, { user, orders });
    });
  });
}

// RIGHT WAY: Convert with util.promisify and compose with async/await
const fetchUserAsync = util.promisify(fetchUserCallback);
const fetchOrdersAsync = util.promisify(fetchOrdersCallback);

async function loadDataRightWay(userId) {
  const user = await fetchUserAsync(userId);
  const orders = await fetchOrdersAsync(user.id);
  return { user, orders };
}

// Manual conversion when a function does NOT follow standard (err, result) signature
function wrapCustomCallback(fn, ...args) {
  return new Promise((resolve, reject) => {
    fn(...args, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
  });
}

// Reverse conversion: Promise function -> error-first callback function (Node built-in!)
const loadDataAsCallback = util.callbackify(loadDataRightWay);

/*
6. How it works internally / flow
   - `util.promisify(fn)` returns a wrapper function that appends an internal `(err, value)` callback,
     calls `fn(...args, cb)`, and resolves or rejects a newly created Promise.
   - Inside an `async` function, `await promise` pauses only THAT function's execution frame (not the
     thread!) and schedules the remainder as a Promise microtask when the Promise settles.

7. Expected output
   Both `loadDataRightWay(1)` and `loadDataAsCallback(1, ...)` return `{ user: { id: 1, name: 'Asha' }, orders: [...] }`.

8. Edge cases and gotchas
   - **Zalgo bug**: A callback function that sometimes runs synchronously and sometimes asynchronously
     causes unpredictable execution order. Always keep async APIs consistently async.
   - Calling `cb()` twice triggers subtle double-response bugs; always `return cb(...)`.
   - `util.promisify` loses `this` context unless you bind it: `util.promisify(obj.method.bind(obj))`.
   - `fs.exists(path, cb)` passes `(boolean)` instead of `(err, result)`—manual Promise wrapper needed,
     though `fs.promises.access()` is preferred anyway.

9. Performance and security notes
   - Sequential `await` (`const a = await f1(); const b = await f2();`) takes `T1 + T2` when independent!
     Use `Promise.all([f1(), f2()])` when tasks don't depend on each other.

10. Common follow-up questions
    Q1: Can an `async` function run synchronously up to the first `await`?
    A1: Yes! Everything before the first `await` runs immediately and synchronously when called.
    Q2: What is `util.promisify.custom`?
    A2: A Symbol property allowing functions with multi-argument callbacks to define custom Promise behavior.

11. Mistakes to avoid
    - Writing `try { someCallbackFn(); } catch (e) {}` (try/catch cannot catch async callback errors).
    - Using `await` inside `Array.prototype.forEach()` (forEach ignores returned Promises!).

12. One-line answer
    Error-first callbacks `(err, data)` can nest into callback hell; `Promises` and `async/await`
    flatten control flow with `try/catch`, and `util.promisify` / `util.callbackify` convert between them.
*/


// ============================================================================
// QUESTION 6: Promise.all, allSettled, race and any, and error handling in async code (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Promise.all, allSettled, race and any, and error handling in async code (Medium)

2. Why interviewers ask this
   Real backends aggregate multiple microservices, DB calls, and timeouts simultaneously. Choosing the
   wrong Promise combinator causes partial outages or unhandled rejections in production.

3. What problem it solves
   Lets you run independent async tasks concurrently while picking the exact failure tolerance you
   need: fail-fast, collect-all-results, timeout-racing, or fallback-mirrors.

4. Explanation in simple English
   - `Promise.all(list)`: Waits for ALL to fulfill; rejects immediately if ANY one rejects (fail-fast).
   - `Promise.allSettled(list)`: Waits for ALL to finish regardless of success/failure; never rejects;
     returns `{ status: 'fulfilled', value }` or `{ status: 'rejected', reason }`.
   - `Promise.race(list)`: Settles as soon as the FIRST Promise settles (whether fulfilled OR rejected).
     Great for implementing timeouts!
   - `Promise.any(list)` (Node 15+): Resolves with the FIRST fulfilled value, ignoring rejections.
     Rejects with `AggregateError` ONLY if ALL input Promises reject.

5. Code: a complete working example with line-by-line comments
*/

const ok = (val, ms) => new Promise((res) => setTimeout(() => res(val), ms));
const fail = (msg, ms) => new Promise((_, rej) => setTimeout(() => rej(new Error(msg)), ms));

async function compareCombinators() {
  // 1. Promise.all -> fail-fast
  let allResult;
  try {
    allResult = await Promise.all([ok("A", 15), fail("B crashed", 5)]);
  } catch (err) {
    allResult = `Rejected fast: ${err.message}`;
  }

  // 2. Promise.allSettled -> partial success safe (dashboards, batch notifications)
  const settled = await Promise.allSettled([ok("Service 1", 10), fail("Service 2 down", 5)]);
  const summary = settled.map((r) => (r.status === "fulfilled" ? r.value : `ERR:${r.reason.message}`));

  // 3. Promise.race -> timeout pattern
  let raceResult;
  try {
    raceResult = await Promise.race([ok("Fast payload", 5), fail("Timeout 20ms", 20)]);
  } catch (err) {
    raceResult = err.message;
  }

  // 4. Promise.any -> fastest healthy mirror (ignores fast failure!)
  const anyResult = await Promise.any([fail("Mirror 1 down", 5), ok("Mirror 2 healthy", 15)]);

  // Also show AggregateError when all fail
  let allFailedMsg = "";
  try {
    await Promise.any([fail("M1", 5), fail("M2", 5)]);
  } catch (err) {
    allFailedMsg = `${err.name}: ${err.errors.map((e) => e.message).join(", ")}`;
  }

  return { allResult, summary, raceResult, anyResult, allFailedMsg };
}

/*
6. How it works internally / flow
   Each combinator subscribes `.then` listeners to every iterable item concurrently, tracking counters
   or resolution flags in closure state, and settles the single returned outer Promise per its rule.

7. Expected output
   Shows `Promise.all` rejecting fast, `allSettled` returning both outcomes, `race` returning the
   5ms winner, and `any` picking "Mirror 2 healthy" even though Mirror 1 failed faster at 5ms.

8. Edge cases and gotchas
   - Empty arrays: `Promise.all([])` resolves to `[]`, `Promise.any([])` rejects with `AggregateError`,
     and `Promise.race([])` stays **pending forever**!
   - Starting Promises BEFORE passing to `Promise.all` or losing one without `.catch` can trigger an
     `unhandledRejection` crash (fatal in Node 15+!) while awaiting an earlier sequential promise!
   - Cancellation: `Promise.race` ignores the loser, it does NOT abort it—pass `AbortController.signal`
     to cancel slow HTTP/DB work.

9. Performance and security notes
   - Never fire unbounded `Promise.all(tenThousandUrls.map(fetch))`—you will exhaust sockets/DB pool.
     Batch or use a concurrency limiter!

10. Common follow-up questions
    Q1: Difference between `Promise.race` and `Promise.any`?
    A1: `race` settles on the first settled promise (win OR error); `any` waits for the first fulfillment.
    Q2: What happens in Node 15+ when a Promise rejects with no `.catch()`?
    A2: Node terminates the process by default (`--unhandled-rejections=throw`).
    Q3: `return promise` vs `return await promise` inside `try/catch`?
    A3: Without `await`, a rejected `return promise` bypasses your local `try/catch` block! Always
        use `return await` inside `try/catch`.

11. Mistakes to avoid
    - Using `Promise.all` when partial results are acceptable (use `Promise.allSettled`).
    - Forgetting `return await` inside `try/catch`.

12. One-line answer
    `Promise.all` is all-or-nothing, `allSettled` returns every outcome, `race` takes the first
    settled promise, and `any` takes the first fulfilled promise unless all reject.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q5: Callbacks -> Promises / async-await ===");
  loadDataWrongWay(1, (err, data) => {
    if (err) console.error(err);
    else console.log("Callback way:", data);
  });
  console.log("Promisified async/await:", await loadDataRightWay(1));
  console.log("Wrapped custom callback:", await wrapCustomCallback(fetchUserCallback, 2));

  loadDataAsCallback(3, (err, data) => {
    if (!err) console.log("Callbackified result:", data);
  });

  console.log("\n=== Q6: Promise Combinators ===");
  console.log(await compareCombinators());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
