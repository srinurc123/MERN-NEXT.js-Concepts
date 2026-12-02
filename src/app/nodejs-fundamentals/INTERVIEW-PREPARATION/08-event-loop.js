// ============================================================
// NODE.JS INTERVIEW PREP: 08 - The Node.js Event Loop
// ============================================================

/*
Q1. Explain the Node.js Event Loop and its main phases.
- Difficulty: Medium
- What interviewer expects: Timers -> Pending -> (Idle/Prepare) -> Poll -> Check -> Close + `nextTick`/Microtasks between phases.
- Common Mistake: Only describing the browser Event Loop (Call Stack + Microtask + Macrotask) and forgetting `process.nextTick` and `setImmediate` / Check phase!
- Short Interview Answer: "The Node.js Event Loop (via Libuv) cycles through 6 phases: Timers (`setTimeout`/`setInterval`), Pending Callbacks, Idle/Prepare (internal), Poll (waiting for & running I/O like `fs`/`http`), Check (`setImmediate`), and Close Callbacks. Between phases, Node drains its `nextTick` queue and V8's `Promise` microtask queue."
*/

/*
Q2. What is the difference between `process.nextTick()` and `Promise.then()`, and `setTimeout(fn, 0)` vs `setImmediate()`?
- Difficulty: Medium / Hard
- What interviewer expects: `nextTick` beats `Promise.then`; inside I/O (`fs.readFile`), `setImmediate` beats `setTimeout(..., 0)`.
- Short Interview Answer: "Both `process.nextTick` and `Promise.then` run before the Event Loop continues, but `process.nextTick` has strictly higher priority and runs before Promise microtasks. For `setTimeout(fn, 0)` vs `setImmediate(fn)`, at top level their order can vary, but inside an I/O callback (Poll phase), `setImmediate` ALWAYS runs first because the Check phase follows Poll immediately."
*/
const fs = require("node:fs");
fs.readFile(__filename, () => {
  setTimeout(() => console.log("Q2 -> setTimeout (2nd inside I/O)"), 0);
  setImmediate(() => console.log("Q2 -> setImmediate (1st inside I/O)"));
});

/*
Q3. How does blocking the Event Loop affect Node.js and what causes it?
- Difficulty: Medium
- What interviewer expects: Freezes all concurrent requests/timers; caused by `*Sync` calls, huge loops, large `JSON.parse`, ReDoS regex.
- Short Interview Answer: "Since JS runs on one thread, any heavy synchronous task—like `fs.readFileSync`, `JSON.parse` on huge files, or large CPU loops—blocks the Event Loop, delaying all timers and other users' HTTP requests until it finishes. For CPU-heavy JS, offload to `worker_threads`."
*/

/*
Q4. Why can recursive `process.nextTick()` starve I/O and timers, and what does `worker_threads` vs `cluster` solve?
- Difficulty: Medium
- Short Interview Answer: "Node drains the entire `nextTick` queue before moving to any Event Loop phase, so recursive `process.nextTick()` traps Node before Timers/Poll ever run (`setImmediate` yields to the next tick). For heavy CPU tasks use `worker_threads`; to scale HTTP across multiple CPU cores use `cluster`."
*/
