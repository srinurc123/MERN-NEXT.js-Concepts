// ============================================================
// 1. CONCEPT NAME: Event Loop Output-Based Examples (6 Must-Know Puzzles)
// ============================================================
// Each example shows: Code -> Question -> Execution Order -> Verified Output!

const fs = require("node:fs");

// Run examples sequentially with small delays so console outputs never interleave!

// ------------------------------------------------------------
// EXAMPLE 1: Sync vs nextTick vs Promise vs setTimeout
// Question: What will be the output order?
// ------------------------------------------------------------
function runExample1() {
  console.log("\n--- Example 1 ---");
  console.log("1");
  setTimeout(() => console.log("2"), 0);
  Promise.resolve().then(() => console.log("3"));
  process.nextTick(() => console.log("4"));
  console.log("5");
  /*
  Execution order:
  - Sync runs first: "1", "5"
  - Microtasks drain before Timers: `nextTick` ("4") beats `Promise.then` ("3")
  - Timers phase runs last: "2"
  Actual Output: 1, 5, 4, 3, 2
  */
}

// ------------------------------------------------------------
// EXAMPLE 2: Chained Promises vs Nested `nextTick`
// Question: Which runs first between chained Promise `.then` and `nextTick`?
// ------------------------------------------------------------
function runExample2() {
  console.log("\n--- Example 2 ---");
  Promise.resolve().then(() => {
    console.log("P1");
    process.nextTick(() => console.log("NT inside P1"));
  });
  Promise.resolve().then(() => console.log("P2"));
  process.nextTick(() => console.log("NT1"));
  /*
  Execution order:
  - `NT1` runs first (nextTick queue drains before Promise queue).
  - Then Promise queue runs `P1` (which queues `NT inside P1`) AND `P2` in the
    same Promise microtask drain!
  - After Promise microtasks drain, `NT inside P1` runs.
  Actual Output: NT1, P1, P2, NT inside P1
  */
}

// ------------------------------------------------------------
// EXAMPLE 3: `setTimeout(fn, 0)` vs `setImmediate(fn)` INSIDE an I/O Callback
// Question: Which runs first inside `fs.readFile`?
// ------------------------------------------------------------
function runExample3() {
  console.log("\n--- Example 3 ---");
  fs.readFile(__filename, () => {
    setTimeout(() => console.log("Timeout"), 0);
    setImmediate(() => console.log("Immediate"));
  });
  /*
  Execution order:
  - `fs.readFile` callback runs in Poll phase.
  - Right after Poll comes Check phase (`setImmediate`) -> logs "Immediate".
  - Next loop's Timers phase runs `setTimeout` -> logs "Timeout".
  Actual Output: Immediate, Timeout (ALWAYS deterministic inside I/O!)
  */
}

// ------------------------------------------------------------
// EXAMPLE 4: `async / await` Microtask Behavior
// Question: In what order do lines log around `await`?
// ------------------------------------------------------------
function runExample4() {
  console.log("\n--- Example 4 ---");
  async function task() {
    console.log("A: inside async before await");
    await Promise.resolve();
    console.log("D: inside async after await"); // Queued as Promise microtask!
  }
  console.log("Start");
  task();
  Promise.resolve().then(() => console.log("C: outer promise"));
  console.log("B: sync end");
  /*
  Execution order:
  - "Start" -> `task()` runs synchronously up to `await` ("A: inside async before await").
  - Continuation after `await` queues in Promise Microtask queue.
  - "B: sync end" runs -> outer Promise ("C") -> `task()` continuation ("D")!
  Actual Output: Start, A: inside async before await, B: sync end, C: outer promise, D: inside async after await
  */
}

// ------------------------------------------------------------
// EXAMPLE 5: Microtasks Between Two `setTimeout` Callbacks
// Question: Does `Promise.then` inside Timer 1 run before Timer 2?
// ------------------------------------------------------------
function runExample5() {
  console.log("\n--- Example 5 ---");
  setTimeout(() => {
    console.log("T1");
    Promise.resolve().then(() => console.log("Microtask after T1"));
  }, 0);
  setTimeout(() => {
    console.log("T2");
  }, 0);
  /*
  Execution order:
  - Modern Node drains microtasks between individual timer callbacks!
  - `T1` logs -> `Microtask after T1` drains immediately -> `T2` logs.
  Actual Output: T1, Microtask after T1, T2
  */
}

// ------------------------------------------------------------
// EXAMPLE 6: `process.nextTick` Inside `setImmediate` + I/O
// Question: What prints first?
// ------------------------------------------------------------
function runExample6() {
  console.log("\n--- Example 6 ---");
  fs.readFile(__filename, () => {
    console.log("1. Poll (fs)");
    setImmediate(() => {
      console.log("3. Check (setImmediate)");
      process.nextTick(() => console.log("4. nextTick after Check"));
    });
    process.nextTick(() => console.log("2. nextTick after Poll"));
  });
  /*
  Execution order:
  - Poll callback prints "1. Poll (fs)".
  - Microtasks drain right after Poll -> "2. nextTick after Poll".
  - Check phase runs `setImmediate` -> "3. Check (setImmediate)".
  - Microtask after Check -> "4. nextTick after Check".
  Actual Output: 1. Poll (fs), 2. nextTick after Poll, 3. Check (setImmediate), 4. nextTick after Check
  */
}

runExample1();
setTimeout(runExample2, 20);
setTimeout(runExample3, 40);
setTimeout(runExample4, 70);
setTimeout(runExample5, 90);
setTimeout(runExample6, 110);
