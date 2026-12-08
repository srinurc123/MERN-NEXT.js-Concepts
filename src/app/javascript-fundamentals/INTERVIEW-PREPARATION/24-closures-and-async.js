/*
===============================================================================
  FILE: 24-closures-and-async.js
  TOPICS: Lexical Scope, Closures, Private State, Event Loop, Microtasks vs Macrotasks
  QUESTIONS:
   47. Closure-based counter / private variables
   48. Event loop output prediction (setTimeout, Promise, sync code order)
===============================================================================
*/

// ============================================================================
// QUESTION 47: Closure-based counter / private variables (Easy)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests foundational understanding of closures: how an inner function retains live
   access to its outer function's lexical scope even after the outer function has returned,
   enabling true data encapsulation without external mutation.

3. What problem it solves:
   Creating private state (counters, bank balances, API tokens, module pattern),
   factory functions, and React hooks / state containers.

4. Approach explained in simple English:
   - Define an outer factory function `createCounter(initialValue = 0)`.
   - Inside it, declare a local variable `let count = initialValue;` (unreachable from outside!).
   - Return an object with methods (`increment`, `decrement`, `reset`, `getValue`) that
     close over `count`.
   - Each call to `createCounter()` creates a brand-new, independent lexical environment
     so two counters never interfere with each other.
*/

// 5. Brute-force / Exposed-property object (NO privacy — anyone can corrupt `counter.count = -999`):
function createExposedCounter(initialValue = 0) {
  return {
    count: initialValue,
    increment() {
      return ++this.count;
    },
    getValue() {
      return this.count;
    },
  };
}

// 6. Optimized / True Closure-Encapsulated Counter (with step, reset, and optional bounds):
// Note: O(1) per operation is already optimal; encapsulation via closure is the key improvement.
function createCounter(initialValue = 0, { step = 1 } = {}) {
  if (typeof initialValue !== "number" || Number.isNaN(initialValue)) {
    throw new TypeError("initialValue must be a valid number");
  }
  // Private variable hidden inside createCounter's closure
  let count = initialValue;

  return {
    increment() {
      count += step;
      return count;
    },
    decrement() {
      count -= step;
      return count;
    },
    reset() {
      count = initialValue;
      return count;
    },
    getValue() {
      return count;
    },
  };
}

/*
7. Dry run:
   - const c1 = createCounter(10, { step: 2 });
     -> creates closure scope #1 with `count = 10, initialValue = 10, step = 2`
   - c1.increment() -> count becomes 12, returns 12
   - c1.count       -> undefined! (cannot read or overwrite private `count` directly)
   - const c2 = createCounter(0);
     -> creates closure scope #2 with `count = 0` (completely separate from c1!)
   - c2.increment() -> 1; c1.getValue() -> still 12!

8. Time and space complexity:
   - Both versions: Time O(1) for every method call; Space O(1) per counter instance (stores one closure environment with `count`).

9. Edge cases:
   - Default arguments `createCounter()` -> starts at `0`, step `1`.
   - Negative start `createCounter(-5)` -> increments to `-4`.
   - Multiple independent instances `c1` & `c2` -> state is isolated per factory call.
   - Direct tampering `c1.count = 999` -> only creates an unrelated property on the returned object; `c1.getValue()` remains untouched!
   - Invalid `initialValue = "abc"` or `NaN` -> throws `TypeError` early.
*/

// 10. Test calls:
console.log("--- Q47: Closure-Based Counter / Private Variables ---");
const counterA = createCounter(10, { step: 5 });
const counterB = createCounter();
console.log("counterA inc:", counterA.increment()); // Expected: 15
console.log("counterA inc:", counterA.increment()); // Expected: 20
console.log("counterA dec:", counterA.decrement()); // Expected: 15
counterA.count = 9999; // Attempt to tamper externally
console.log("counterA getValue (protected):", counterA.getValue()); // Expected: 15
console.log("counterB getValue (isolated):", counterB.getValue());  // Expected: 0
console.log("counterA reset:", counterA.reset());                   // Expected: 10
const exposed = createExposedCounter(1);
exposed.count = -999; // Exposed version fails privacy!
console.log("Exposed tampered:", exposed.getValue()); // Expected: -999

/*
11. Common follow-up questions:
   - Q: Classic loop closure bug: why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print `3, 3, 3`?
     A: `var` is function-scoped, so all 3 callbacks close over the SAME `i` (which is `3` when timers run). Using `let i` creates a fresh block binding per iteration (`0, 1, 2`)!
   - Q: How do ES2022 classes achieve private fields without factory closures?
     A: Using `#count = 0` inside a `class`, which enforces engine-level privacy across instances while sharing methods on the prototype (lower memory if creating 100,000 instances).
   - Q: Can closures cause memory leaks?
     A: Yes, if a long-lived closure unintentionally captures a huge unused object or DOM node in its scope chain.

12. Mistakes to avoid:
   - Putting `let count` outside the factory (in global/module scope), causing all instances to share the same state!
   - Returning `count` directly as a property `{ count, increment }` (`count` is copied by value as a primitive and stays frozen at `0`!).
   - Calling `reset()` by mutating `initialValue` instead of keeping `initialValue` untouched.
*/


// ============================================================================
// QUESTION 48: Event loop output prediction (setTimeout, Promise, sync code order) (Medium)
// ============================================================================

/*
2. Why interviewers ask this:
   Tests exact mental model of JavaScript's single-threaded concurrency:
   Call Stack (Synchronous) -> Microtask Queue (`Promise.then`, `queueMicrotask`, `await` continuations)
   -> Macrotask / Task Queue (`setTimeout`, `setInterval`, I/O).

3. What problem it solves:
   Debugging race conditions, UI rendering stalls (starving the browser by flooding
   microtasks), and predicting execution order in async/await code.

4. Approach explained in simple English:
   - **Rule 1 (Sync First)**: All top-level synchronous code—INCLUDING the executor function
     passed to `new Promise((resolve) => { ... })`—runs immediately on the Call Stack!
   - **Rule 2 (Microtasks Next)**: Once the Call Stack is empty, the Event Loop drains
     the **ENTIRE** Microtask Queue (`Promise.then/catch/finally`, `await` rest-of-function,
     `queueMicrotask`) BEFORE taking even ONE macrotask! Even new microtasks queued by a
     microtask run before the next macrotask.
   - **Rule 3 (One Macrotask at a Time)**: Then the Event Loop picks ONE macrotask
     (`setTimeout(..., 0)`), runs it to completion, and then drains all newly queued
     microtasks again before moving to the next macrotask!
*/

// 5. Brute-force / Naive mental model (WRONG): "setTimeout(..., 0) runs immediately after sync, or Promises run after setTimeout(0)"
// Let's demonstrate the actual execution step-by-step in runnable code!

// 6. Optimized / Accurate Event Loop Demonstration:
function runEventLoopPuzzle() {
  const trace = [];

  trace.push("1. Sync start");

  setTimeout(() => {
    trace.push("6. Macrotask: setTimeout 1");
    Promise.resolve().then(() => {
      trace.push("7. Microtask inside setTimeout 1");
    });
  }, 0);

  setTimeout(() => {
    trace.push("8. Macrotask: setTimeout 2");
  }, 0);

  const promise = new Promise((resolve) => {
    // Promise executor runs SYNCHRONOUSLY!
    trace.push("2. Sync inside Promise executor");
    resolve("resolved-value");
  });

  promise
    .then(() => {
      trace.push("4. Microtask: Promise.then 1");
    })
    .then(() => {
      trace.push("5. Microtask: Promise.then 2 (chained)");
    });

  // Async/await desugars: code before `await` is sync; code after `await` is a microtask!
  async function asyncDemo() {
    trace.push("2b. Sync before await");
    await Promise.resolve();
    trace.push("4b. Microtask after await");
  }
  asyncDemo();

  trace.push("3. Sync end");

  // Print final recorded order once all tasks finish (20ms > 0ms timers)
  setTimeout(() => {
    console.log("--- Q48: Event Loop Output Order ---");
    trace.forEach((line) => console.log("  ", line));
  }, 20);
}

/*
7. Dry run (Tracing Call Stack, Microtask Queue, Macrotask Queue):
   - Sync phase (Call Stack):
     1) logs "1. Sync start"
     2) schedules setTimeout #1 in Macrotask Queue: [T1]
     3) schedules setTimeout #2 in Macrotask Queue: [T1, T2]
     4) `new Promise` executor runs SYNC -> logs "2. Sync inside Promise executor", resolves!
     5) `.then(P1)` queued in Microtask Queue: [P1]
     6) `asyncDemo()` runs SYNC up to `await`: logs "2b. Sync before await", queues continuation `A1` in Microtask Queue: [P1, A1]
     7) logs "3. Sync end"
   - Call Stack empty! Drain ALL Microtasks:
     8) P1 runs -> logs "4. Microtask: Promise.then 1", queues chained P2: [A1, P2]
     9) A1 runs -> logs "4b. Microtask after await": [P2]
    10) P2 runs -> logs "5. Microtask: Promise.then 2 (chained)": []
   - Microtask Queue empty! Pick ONE Macrotask (T1):
    11) T1 runs -> logs "6. Macrotask: setTimeout 1", queues microtask M_in_T1
    12) T1 ends -> Drain Microtasks BEFORE T2! -> M_in_T1 runs -> logs "7. Microtask inside setTimeout 1"
   - Pick next Macrotask (T2):
    13) T2 runs -> logs "8. Macrotask: setTimeout 2"

8. Time and space complexity:
   - Event loop dispatch overhead per task: Time O(1) queue enqueue/dequeue; Space O(T) for T pending tasks/microtasks in queues.

9. Edge cases:
   - `new Promise((res) => { console.log("sync"); })` without calling `res()` -> `.then()` NEVER runs!
   - Infinite microtask loop `function loop() { Promise.resolve().then(loop); }` -> starves `setTimeout`, UI rendering, and I/O forever!
   - `setTimeout(fn, 0)` vs `setTimeout(fn, 0)` -> ordered by registration (when delay is equal in browsers/Node).
   - `await 123` (non-promise) -> still suspends and schedules the rest of the `async` function as a microtask!
*/

// 10. Test calls:
runEventLoopPuzzle();
/* Expected output after ~20ms:
   1. Sync start
   2. Sync inside Promise executor
   2b. Sync before await
   3. Sync end
   4. Microtask: Promise.then 1
   4b. Microtask after await
   5. Microtask: Promise.then 2 (chained)
   6. Macrotask: setTimeout 1
   7. Microtask inside setTimeout 1
   8. Macrotask: setTimeout 2
*/

/*
11. Common follow-up questions:
   - Q: In Node.js, where does `process.nextTick()` fit relative to `Promise.then()`?
     A: `process.nextTick()` has its own queue that drains even BEFORE Promise microtasks at each phase transition!
   - Q: Does `await` block the main thread?
     A: No! It pauses only the current `async` function, returns control to the Call Stack, and resumes the remainder as a microtask once the awaited Promise settles.
   - Q: What happens if a `setTimeout` is nested inside a `Promise.then()` while another `setTimeout` was already queued?
     A: The earlier `setTimeout` is already ahead in the Macrotask Queue, so it runs first, followed by the newly queued `setTimeout`.

12. Mistakes to avoid:
   - Thinking `new Promise((resolve) => { ... })` runs asynchronously—the executor body runs 100% SYNCHRONOUSLY!
   - Thinking `setTimeout(fn, 0)` runs before `Promise.then()` because `0ms` looks immediate.
   - Forgetting that chained `.then().then()` handlers are queued one step at a time as each previous `.then` resolves (which is why `4b` runs before `5`!).
*/
