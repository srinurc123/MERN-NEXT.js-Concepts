// ============================================================
// A. CONCEPT NAME: JavaScript Engine and Runtime Basics
// ============================================================

// ============================================================
// B. WHAT IS IT?
// ============================================================
/*
  People often confuse the "JavaScript Engine" with the "JavaScript Runtime".
  They are two different layers:

  1. JavaScript Engine (e.g., V8 in Chrome/Node, SpiderMonkey in Firefox):
     A program that reads your JS code and executes it.
     Inside the Engine, there are two main components:
     - Memory Heap:
       Unstructured memory pool where objects, arrays, and functions are
       allocated and stored (and later cleaned up by the Garbage Collector).
     - Call Stack:
       A LIFO (Last-In, First-Out) stack that tracks which function is
       currently running and what called it.

  2. JavaScript Runtime (e.g., Chrome Browser, Node.js, Deno, Bun):
     The complete environment around the engine.
     Runtime = JS Engine (Call Stack + Heap)
             + Host APIs (Web APIs like `fetch`, `DOM`, `setTimeout` in Browser;
                          or Node APIs like `fs`, `http`, `timers` via libuv in Node)
             + Callback / Task Queue (Macrotask Queue) & Microtask Queue
             + Event Loop (the coordinator that pushes queued callbacks onto
               the Call Stack once the Call Stack is empty).
*/

// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
/*
  The JS Engine alone ONLY knows ECMAScript (variables, loops, functions,
  math, promises). It does NOT have `setTimeout`, `fetch`, `console.log`,
  `document`, or `fs.readFile` built into the core language!

  - Why the Runtime exists:
    Without the Runtime's Web APIs / Node APIs and Event Loop, JS could not
    make network requests, read files, listen for button clicks, or schedule
    timers without freezing the entire application.
  - Real project usage (React / Next.js / Node.js):
    - In React: When a user clicks a button or a `fetch()` resolves, the
      browser runtime queues your state-update callback and the Event Loop
      schedules it cleanly on the Call Stack.
    - In Node.js: When 1,000 users hit your Express/Next.js API at once,
      Node's runtime (libuv) handles database/network waits asynchronously
      so the single Call Stack stays free for other requests.
*/

// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
/*
  Imagine a busy Customer Service Desk:
  - Call Stack = The ONE desk clerk currently answering a phone call.
    Only one person speaks at the desk at a time.
  - Memory Heap = The filing cabinet behind the clerk where customer folders
    (objects/arrays) are stored.
  - Web/Node APIs = Back-office assistants (e.g., checking a warehouse or
    waiting 5 minutes for an email reply). The clerk hands off slow tasks to
    these assistants instead of sitting idle.
  - Queues (Microtask & Macrotask) = Waiting lines outside the desk for
    assistants who finished their work and have updates to report.
    (VIP line = Microtask Queue for Promises; Regular line = Callback Queue for timers).
  - Event Loop = The floor manager who checks: "Is the clerk's desk (Call Stack)
    completely free? Yes! Let the VIP line go first, then the regular line."
*/

// ============================================================
// E. SYNTAX
// ============================================================
/*
  There is no special keyword for the Engine or Runtime—you interact with
  them automatically whenever you write functions, create objects, or use
  host APIs:

  // Uses Call Stack (function frames) + Memory Heap (object allocation):
  const user = { name: "Asha" }; // Allocated in Heap
  function greet(u) {            // Pushed onto Call Stack when called
    return `Hi ${u.name}`;
  }

  // Uses Runtime API (`setTimeout`) + Event Loop + Microtask (`Promise`):
  setTimeout(() => console.log("Macrotask / Timer"), 0);
  Promise.resolve().then(() => console.log("Microtask / Promise"));
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner-friendly): Visualizing the Call Stack (LIFO) & Heap
function example1CallStackAndHeap() {
  console.log("--- Example 1: Call Stack & Memory Heap ---");

  // Stored in Memory Heap; `profile` holds a reference (pointer) to it.
  const profile = { name: "Rohan", role: "Frontend Dev" };

  function third(user) {
    console.log("  Inside third() -> greeting:", user.name);
    // When third() returns, its stack frame is popped off the Call Stack.
  }

  function second(user) {
    console.log("  Inside second() -> calling third()");
    third(user);
    console.log("  Back in second()");
  }

  function first(user) {
    console.log("  Inside first() -> calling second()");
    second(user);
    console.log("  Back in first()");
  }

  first(profile);
}

// Example 2 (Real-world Developer Example): Runtime Coordination
// Simulating an API fetch + UI toast timer + synchronous render in one flow.
// Notice the execution order: Sync (Call Stack) -> Microtask (Promise) -> Macrotask (setTimeout).
function example2RuntimeCoordination() {
  console.log("\n--- Example 2: Engine + Runtime + Event Loop Order ---");

  console.log("1. [Call Stack] Component render started");

  // Handed off to Runtime Timer API -> goes to Callback (Macrotask) Queue
  setTimeout(() => {
    console.log("4. [Macrotask Queue] setTimeout(0) callback ran (e.g., hide toast)");
  }, 0);

  // Promise `.then` callback -> goes to Microtask Queue (higher priority than setTimeout)
  Promise.resolve({ status: 200, items: 5 }).then((response) => {
    console.log(
      `3. [Microtask Queue] Promise resolved with status ${response.status} (${response.items} items)`
    );
  });

  console.log("2. [Call Stack] Component render finished");
}

example1CallStackAndHeap();
example2RuntimeCoordination();

// ============================================================
// G. STEP-BY-STEP EXECUTION
// ============================================================
/*
  Let's trace `example2RuntimeCoordination()` step-by-step:
  1. `example2RuntimeCoordination` is pushed onto the Call Stack.
  2. `console.log("1. ...")` runs synchronously and prints immediately.
  3. `setTimeout(cb, 0)` is called:
     - The JS Engine hands the timer off to the Runtime (Node/Browser timer API).
     - After 0ms, the Runtime places `cb` into the Callback (Macrotask) Queue.
     - It CANNOT enter the Call Stack yet because `example2RuntimeCoordination` is still running.
  4. `Promise.resolve(...).then(cb2)` is called:
     - The Promise resolves immediately, placing `cb2` into the Microtask Queue.
  5. `console.log("2. ...")` runs synchronously and prints immediately.
  6. `example2RuntimeCoordination` finishes and is popped off the Call Stack.
     Now the Call Stack is EMPTY!
  7. The Event Loop checks the Microtask Queue FIRST:
     - Moves `cb2` to the Call Stack -> prints `"3. [Microtask Queue] Promise resolved..."`.
  8. Microtask Queue is now empty. Event Loop checks the Macrotask Queue:
     - Moves `cb` to the Call Stack -> prints `"4. [Macrotask Queue] setTimeout(0)..."`.

  Expected Output:
  --- Example 1: Call Stack & Memory Heap ---
    Inside first() -> calling second()
    Inside second() -> calling third()
    Inside third() -> greeting: Rohan
    Back in second()
    Back in first()

  --- Example 2: Engine + Runtime + Event Loop Order ---
  1. [Call Stack] Component render started
  2. [Call Stack] Component render finished
  3. [Microtask Queue] Promise resolved with status 200 (5 items)
  4. [Macrotask Queue] setTimeout(0) callback ran (e.g., hide toast)
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
function demonstrateCommonMistakes() {
  console.log("\n--- Common Mistakes ---");

  // Mistake 1: Infinite recursion causing Call Stack Overflow
  // Incorrect: A recursive function without a stopping base case keeps pushing
  // frames onto the Call Stack until the Engine runs out of stack space.
  function brokenCountdown(n) {
    // Missing: if (n <= 0) return;
    return brokenCountdown(n - 1);
  }

  try {
    brokenCountdown(5);
  } catch (err) {
    console.log("Mistake 1 Caught (Stack Overflow):", err.message);
  }

  // Correct: Always define a base case
  function safeCountdown(n, results = []) {
    if (n <= 0) return results;
    results.push(n);
    return safeCountdown(n - 1, results);
  }
  console.log("Mistake 1 Fixed (with base case):", safeCountdown(3));

  // Mistake 2: Thinking `setTimeout(fn, 0)` runs immediately or before Promises
  // Incorrect assumption: "0ms delay means run right now!"
  // Reality: `0ms` means "minimum delay before entering the Macrotask Queue",
  // and it still waits for ALL synchronous code AND ALL microtasks to finish.
  console.log("Mistake 2 Note: Sync code always beats setTimeout(..., 0) and Promises.");
}

demonstrateCommonMistakes();

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
/*
  You don't "turn on" the Engine or Runtime, but knowing how they work helps you:
  - Avoid blocking the Call Stack: break heavy CPU tasks into chunks or move
    them to Web Workers (browser) / Worker Threads (Node.js).
  - Avoid Memory Heap leaks in React/Node: clean up event listeners, `setInterval`
    timers, and huge global caches when components unmount or requests end.
  - Debug async ordering bugs: know why `Promise.then` / `async-await` runs
    before `setTimeout(..., 0)`.
*/

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
/*
  1. "Is `setTimeout` part of JavaScript (ECMAScript) or the Runtime?"
     -> It is part of the Runtime (Browser Web API / Node.js API), NOT the
        ECMAScript specification or V8 engine core.
  2. "What happens when the Call Stack gets too deep?"
     -> You get `RangeError: Maximum call stack size exceeded` (Stack Overflow).
  3. "Which has higher priority in the Event Loop: Microtasks or Macrotasks?"
     -> Microtasks (`Promise.then`, `queueMicrotask`, `MutationObserver`) ALWAYS
        drain completely before the Event Loop picks up the next Macrotask
        (`setTimeout`, `setInterval`, I/O callbacks).
  4. "Where are primitive values vs objects stored?"
     -> Conceptually in JS teaching: fixed-size primitives on the stack/frame
        and dynamic objects/arrays/closures in the Memory Heap (though V8 may
        optimize under the hood).
  5. "What happens if a microtask keeps scheduling another microtask forever?"
     -> Starvation! Macrotasks (`setTimeout`, UI clicks/repaints) will never run.
*/

// ============================================================
// K. QUICK REVISION
// ============================================================
/*
  - Engine (e.g., V8) = Call Stack (runs code) + Memory Heap (stores objects).
  - Runtime (Browser/Node) = Engine + Host APIs + Queues + Event Loop.
  - Call Stack is LIFO; Event Loop only moves queued work when Call Stack is empty.
  - Microtask Queue (Promises) always runs before Macrotask Queue (`setTimeout`).
*/

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
/*
  1. Predict the exact console output order before running:
     console.log("A");
     setTimeout(() => console.log("B"), 0);
     Promise.resolve().then(() => console.log("C"));
     console.log("D");
     Expected output: A, D, C, B. (Sync -> Sync -> Microtask -> Macrotask)

  2. Why can a `while (true) {}` loop freeze an entire browser tab even if you
     have a `setTimeout` scheduled to stop it after 1 second?
     Hint: The Event Loop cannot push the `setTimeout` callback onto the Call
     Stack until the Call Stack becomes empty—which `while (true)` never allows.
*/
