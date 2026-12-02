// ============================================================
// A. CONCEPT NAME: Synchronous vs Asynchronous & Blocking vs Non-Blocking
// ============================================================

/*
B. WHAT IS IT?
- Synchronous (Blocking): Code runs strictly one line after another. Each step
  must finish completely before the next line starts.
- Asynchronous (Non-Blocking): Slow tasks (timers, API calls, file reads) are
  started and handed off to the browser/Node.js runtime so JavaScript can keep
  running other code, and handle the result later when ready.

C. WHY DO WE NEED IT?
JavaScript runs on a SINGLE main thread. If an API request took 2 seconds
synchronously, the entire webpage UI (clicks, scrolling, typing) would freeze!
Asynchronous code keeps UIs and Node.js servers fast and responsive.

D. REAL-LIFE EXAMPLE
- Synchronous: Waiting at a coffee counter and blocking the line until your
  coffee is brewed before the next customer can even order.
- Asynchronous: Ordering coffee, getting a buzzer, stepping aside, and picking
  up your coffee when the buzzer rings.

E. SYNTAX
// Synchronous:
console.log("1");
console.log("2");

// Asynchronous:
console.log("Start");
setTimeout(() => console.log("Done later"), 10);
console.log("End"); // Runs BEFORE "Done later"!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Sync vs Async Execution Order
console.log("1. Sync: Order coffee");

setTimeout(() => {
  console.log("3. Async: Coffee ready! (runs after current sync code)");
}, 10);

console.log("2. Sync: Check phone while waiting");

// Example 2 (Real-World): Blocking Loop vs Non-Blocking Pattern
function simulateNonBlockingFetch(endpoint, onDone) {
  console.log(`Sending request to ${endpoint}...`);
  setTimeout(() => {
    onDone({ status: 200, data: ["Item A", "Item B"] });
  }, 15);
}

simulateNonBlockingFetch("/api/products", (res) => {
  console.log("Received response:", res);
});
console.log("UI stays responsive while /api/products loads!");

/*
G. STEP-BY-STEP EXECUTION
1. `"1. Sync: Order coffee"` logs immediately.
2. `setTimeout(..., 10)` registers the callback with the runtime timer and returns
   immediately (non-blocking).
3. `"2. Sync: Check phone..."` logs immediately.
4. `simulateNonBlockingFetch` starts a 15ms timer, then `"UI stays responsive..."` logs.
5. After the Call Stack is empty and timers expire, callbacks run!

Expected Output:
1. Sync: Order coffee
2. Sync: Check phone while waiting
Sending request to /api/products...
UI stays responsive while /api/products loads!
3. Async: Coffee ready! (runs after current sync code)
Received response: { status: 200, data: [ 'Item A', 'Item B' ] }
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Writing heavy synchronous loops (`for (let i = 0; i < 1e9; i++)`) on the
// main thread, which blocks timers, Promises, and user clicks!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Use async patterns (`fetch`, Promises, `async/await`) for ALL network calls,
// timers, database queries, and file I/O.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Is JavaScript single-threaded or multi-threaded? Single-threaded for JS
//    execution, while the browser/Node runtime handles async I/O in the background.
// 2. Why is `setTimeout(fn, 0)` still asynchronous? It waits until the current
//    Call Stack finishes!

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Sync runs line by line and blocks; Async delegates slow work and runs later.
// - JS is single-threaded—never block the main thread with heavy sync work.
// - Async code always runs AFTER the current synchronous code finishes.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. In what order do A, B, C log?
//    console.log("A"); setTimeout(() => console.log("B"), 0); console.log("C");
//    (Answer: A, C, B)
// 2. Why shouldn't you use `fs.readFileSync` inside a busy Node.js API route?
