// ============================================================
// 1. CONCEPT NAME: What is the Node.js Event Loop, Call Stack & Queues?
// ============================================================

/*
2. WHAT IS IT?
The **Event Loop** (powered by Libuv) is the coordinator that lets single-threaded
Node.js perform non-blocking async work:
- **Call Stack**: Executes synchronous JS code line by line (LIFO).
- **`nextTick` Queue & Microtask Queue**: Hold `process.nextTick()` (Node's own queue,
  draining FIRST!) followed by V8's Microtask Queue (`Promise.then/catch/finally`,
  `queueMicrotask`, `await` continuations). Both drain AFTER sync code and BETWEEN Event Loop phases!
- **Callback / Macrotask Queues**: Hold `setTimeout`, I/O (`fs`, `http`), and
  `setImmediate` callbacks waiting for their Event Loop phase.

3. WHY DO WE NEED IT?
Without the Event Loop, Node couldn't hand slow I/O to Libuv and pick up results
later—it would either wait idly or crash.

4. WHAT PROBLEM DOES IT SOLVE?
Coordinates thousands of async callbacks cleanly onto one single JS Call Stack.

5. SIMPLE REAL-LIFE ANALOGY
A single chef (Call Stack) assisted by a manager (Event Loop):
1. Chef finishes current dish (Sync code).
2. Chef clears ALL urgent priority tickets on the counter (`nextTick` -> Promises).
3. Manager hands over the next ready oven/delivery order (Timers / I/O / `setImmediate`).

6. BASIC SYNTAX
console.log("1: Call Stack");
setTimeout(() => console.log("4: Timer Queue"), 0);
Promise.resolve().then(() => console.log("3: Promise Microtask"));
process.nextTick(() => console.log("2: nextTick Microtask"));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Priority Order Between Sync, nextTick, Promise & Timer
console.log("A: Sync start");
setTimeout(() => console.log("E: setTimeout (Macrotask)"), 0);
Promise.resolve().then(() => console.log("D: Promise.then (Microtask)"));
process.nextTick(() => console.log("C: process.nextTick (Microtask)"));
console.log("B: Sync end");

// Example 2 (Real Node.js Usage): Async Work Inside I/O Still Respects Queues
const fs = require("node:fs");
fs.readFile(__filename, () => {
  Promise.resolve().then(() => console.log("F: Microtask inside fs callback"));
  setImmediate(() => console.log("G: setImmediate inside fs callback"));
});

/*
8. LINE-BY-LINE EXPLANATION
- Sync lines `"A"` and `"B"` run first on the Call Stack.
- Stack empties -> Microtasks drain: `nextTick` (`"C"`) ALWAYS runs before `Promise` (`"D"`).
- Then Event Loop enters Timers phase (`"E"`).
- Later in Poll phase, `fs.readFile` callback runs -> drains its Microtask (`"F"`)
  BEFORE moving to Check phase (`"G"`).

9. EXPECTED OUTPUT
A: Sync start
B: Sync end
C: process.nextTick (Microtask)
D: Promise.then (Microtask)
E: setTimeout (Macrotask)
F: Microtask inside fs callback
G: setImmediate inside fs callback

10. HOW NODE.JS EXECUTES THIS
V8 drains the Call Stack -> Node drains `nextTick` queue -> V8 drains Promise
microtask queue -> Libuv steps through Event Loop phases.

11. COMMON MISTAKES
- Mistake: Thinking `setTimeout(fn, 0)` runs before `Promise.then()` or `nextTick()`.

12. WHEN TO USE IT IN REAL PROJECTS
Every time you debug callback order, timer timing, or startup hooks in Node.js.

13. IMPORTANT INTERVIEW POINTS
1. Order of execution: Sync Call Stack -> `process.nextTick` -> `Promise` microtasks -> Event Loop phases.
2. When do Microtasks run in Node.js? After sync code AND between every phase/callback.

14. QUICK REVISION NOTES
- Call Stack = current sync execution.
- Microtasks (`nextTick` -> `Promise`) always run before Timers/I/O/Immediate.
- Event Loop loops while active handles remain, then exits.

15. PRACTICE EXERCISES
1. Predict the exact output order before running this file!
2. Add a `queueMicrotask(() => console.log("QM"))` and see where it runs relative to `Promise.then`.
*/
