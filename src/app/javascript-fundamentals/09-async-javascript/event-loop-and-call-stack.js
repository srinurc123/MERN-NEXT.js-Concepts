// ============================================================
// A. CONCEPT NAME: Event Loop, Call Stack, Microtasks & Macrotasks
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
JavaScript is **single-threaded** (executes one line at a time on one Call Stack),
yet handles async work non-blockingly using the **Event Loop**:
1. Call Stack: Runs synchronous code (LIFO — Last In, First Out).
2. Web APIs / Node libuv: Handles timers (`setTimeout`), network (`fetch`), I/O outside JS.
3. **Microtask Queue** (HIGH priority): `Promise.then/catch/finally`, `queueMicrotask`,
   `await` continuations. Drained **completely** after every Call Stack clear!
4. **Macrotask / Callback Queue** (LOWER priority): `setTimeout`, `setInterval`, I/O.
   Event loop picks ONE macrotask only after the Microtask Queue is empty.
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Keeps browser UI responsive and Node.js servers handling thousands of requests
  without freezing while waiting for network/database calls.
- Understanding **Microtask vs Macrotask priority** is one of the TOP JS interview topics!
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
Coffee shop with ONE barista (Call Stack):
- Walk-in espresso shots (`Sync code`) -> made immediately on the spot.
- VIP mobile orders (`Microtasks / Promises`) -> ALL waiting VIP orders get served
  BEFORE calling the next regular ticket!
- Regular waiting tickets (`Macrotasks / setTimeout`) -> called one at a time only
  when both the counter AND the VIP line are empty.
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
console.log("1. Sync");                                 // Call Stack
setTimeout(() => console.log("4. Macrotask"), 0);       // Macrotask Queue
Promise.resolve().then(() => console.log("3. Micro"));  // Microtask Queue
console.log("2. Sync");                                 // Call Stack
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Classic Sync -> Microtask -> Macrotask order
console.log("--- Example 1 (Watch output order!) ---");
console.log("1. Sync start");

setTimeout(() => {
  console.log("4. setTimeout (Macrotask)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Promise.then (Microtask)");
});

console.log("2. Sync end");

// Example 2 (Practical): Chained Microtasks STILL beat `setTimeout(..., 0)`
Promise.resolve()
  .then(() => {
    console.log("5. Microtask 1");
    // Even queuing a nested microtask runs BEFORE `setTimeout`!
    queueMicrotask(() => console.log("6. Nested Microtask 2"));
  });

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `"1. Sync start"` runs immediately on Call Stack.
2. `setTimeout(..., 0)` registers timer -> callback moves to Macrotask Queue.
3. `Promise.resolve().then(...)` schedules callback in Microtask Queue.
4. `"2. Sync end"` runs on Call Stack -> Call Stack is now EMPTY.
5. Event Loop checks Microtask Queue FIRST -> runs `"3. Promise.then"` (and Example 2 microtasks).
6. Once Microtask Queue is completely empty, Event Loop picks `"4. setTimeout"`.

Expected Output:
--- Example 1 (Watch output order!) ---
1. Sync start
2. Sync end
3. Promise.then (Microtask)
5. Microtask 1
6. Nested Microtask 2
4. setTimeout (Macrotask)
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
console.log("\n--- Common Mistakes ---");

// 1. Thinking `setTimeout(fn, 0)` runs immediately or guarantees exact ms timing
// `0ms` means "AT LEAST 0ms, AFTER sync code AND all pending microtasks finish!"

// 2. Blocking the main thread with heavy synchronous `while` loops freezes timers & UI!
// Keep CPU-heavy loops off the main thread (use Web Workers / Worker Threads / chunking).
console.log("Mistake note: Sync code always finishes BEFORE any Promise/setTimeout callback.");

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- Use `Promise` / `async-await` for async workflows.
- Use `setTimeout(fn, 0)` (or `queueMicrotask`) intentionally only when deferring work
  until after current synchronous stack / DOM updates complete.
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. Execution priority: **Synchronous Call Stack** -> **ALL Microtasks** -> **1 Macrotask**
   -> (drain ALL new Microtasks again) -> next Macrotask.
2. Microtask starvation: If a microtask infinitely queues another microtask
   (`function loop() { Promise.resolve().then(loop); }`), macrotasks (`setTimeout`) and UI renders starve!
3. Inside `new Promise((resolve) => { console.log("sync!"); resolve(); })`, the executor
   runs **synchronously**; only `.then()` callbacks are asynchronous microtasks!
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- JS is single-threaded; async works via Call Stack + Queues + Event Loop.
- Sync code runs first, then ALL Microtasks (`Promise.then`, `queueMicrotask`), then Macrotasks (`setTimeout`).
- `new Promise(executor)` runs `executor` synchronously; `.then()` runs as a microtask.
- `setTimeout(fn, 0)` guarantees minimum delay, not exact timing.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. Predict exact output order:
    console.log("A");
    setTimeout(() => console.log("B"), 0);
    new Promise((res) => { console.log("C"); res(); }).then(() => console.log("D"));
    console.log("E");
    Hint: Promise executor (`"C"`) is synchronous! Answer: `A`, `C`, `E`, `D`, `B`.

Q2. Why can an infinite chain of `Promise.resolve().then(...)` freeze `setTimeout`?
    Hint: Event loop drains the entire Microtask Queue before taking the next Macrotask.
*/
