/**
 * File: 02-event-loop.js
 * Topics Covered: Event Loop Phases, libuv Thread Pool, Microtasks vs Macrotasks, Output Prediction
 * Node.js Version: Node.js 18+ (Microtask priority rules updated in Node 11+ matching browsers)
 *
 * Questions in this file:
 * (3) Event loop phases explained (timers, pending callbacks, poll, check, close) and the libuv thread pool
 * (4) process.nextTick vs setImmediate vs setTimeout vs Promise microtasks, with output prediction
 */

"use strict";

const fs = require("node:fs");
const crypto = require("node:crypto");

// ============================================================================
// QUESTION 3: Event loop phases explained (timers, pending callbacks, poll, check, close) and the libuv thread pool (Medium)
// ============================================================================

/*
1. Question title + difficulty
   Event loop phases explained (timers, pending callbacks, poll, check, close) and the libuv thread pool (Medium)

2. Why interviewers ask this
   The event loop is the heart of Node.js. Interviewers want to see if you understand how callbacks
   are scheduled, why timers aren't guaranteed to fire to the exact millisecond, and which operations
   consume the libuv thread pool.

3. What problem it solves
   Explains why slow synchronous code delays timers, why `setImmediate` inside an I/O callback runs
   before `setTimeout(..., 0)`, and why concurrent crypto/fs operations hit a default 4-worker bottleneck.

4. Explanation in simple English
   Node's event loop cycles through 6 main macrotask phases repeatedly while work remains:
   1. Timers: executes expired `setTimeout` and `setInterval` callbacks.
   2. Pending callbacks: executes certain OS-level system callbacks (e.g., deferred TCP errors).
   3. Idle / Prepare: internal libuv housekeeping before polling.
   4. Poll: waits for and executes new I/O events (`fs`, incoming HTTP data). Blocks here briefly
      waiting for events unless timers or `setImmediate` callbacks are queued.
   5. Check: executes `setImmediate` callbacks immediately after the Poll phase finishes.
   6. Close callbacks: executes `'close'` event callbacks (e.g., `socket.on('close', ...)`).

   Between EVERY phase (and after every callback in Node 11+), Node drains:
   - First: `process.nextTick` queue (highest priority!)
   - Second: Promise microtask queue (`Promise.then`, `queueMicrotask`, `await` continuations)

   Meanwhile, the libuv Thread Pool (default 4 threads) handles operations that OS kernels do not
   expose asynchronously across platforms: `fs.*` file I/O, `dns.lookup()`, `crypto.pbkdf2/scrypt`,
   and `zlib` compression.

5. Code: a complete working example with line-by-line comments
*/

function demonstrateThreadPoolBehavior() {
  return new Promise((resolve) => {
    const start = Date.now();
    // Default UV_THREADPOOL_SIZE is 4.
    // Tasks 1-4 run concurrently on the 4 threads; task 5 waits until one thread frees up!
    const timings = [];
    let finished = 0;
    const total = 5;

    for (let i = 1; i <= total; i++) {
      crypto.pbkdf2("password", "salt", 30000, 32, "sha512", () => {
        timings.push({ task: i, elapsedMs: Date.now() - start });
        finished++;
        if (finished === total) {
          resolve(timings);
        }
      });
    }
  });
}

// WRONG WAY vs RIGHT WAY: starving the event loop vs yielding
function starveNextTickDemo() {
  // WRONG WAY: Recursive `process.nextTick` starves the Poll/Timers phase forever because
  // Node drains the entire nextTick queue before moving to the next phase!
  let count = 0;
  function boundedNextTick() {
    if (count < 3) {
      count++;
      process.nextTick(boundedNextTick);
    }
  }
  boundedNextTick();

  // RIGHT WAY: Use `setImmediate` when breaking up recursive async work so I/O & timers still run.
  return new Promise((resolve) => {
    let steps = 0;
    function stepSafely() {
      steps++;
      if (steps < 3) {
        setImmediate(stepSafely); // Yields to Check phase next tick after I/O poll
      } else {
        resolve(`Completed ${steps} safe recursive ticks without I/O starvation`);
      }
    }
    setImmediate(stepSafely);
  });
}

/*
6. How it works internally / flow
   Boot script -> Run top-level sync JS -> Drain nextTick queue -> Drain Promise microtasks ->
   Enter Event Loop: [Timers] -> (microtasks) -> [Pending] -> (microtasks) -> [Poll] -> (microtasks)
   -> [Check (setImmediate)] -> (microtasks) -> [Close] -> (microtasks) -> Repeat until no refs left.

7. Expected output
   Shows 5 `pbkdf2` tasks where 4 complete in roughly the same wave and the 5th completes later,
   plus a safe `setImmediate` yield message.

8. Edge cases and gotchas
   - `setTimeout(fn, 0)` is internally clamped to 1ms (`setTimeout(fn, 1)`), so on startup CPU timing
     determines whether Timers or I/O-less Poll -> Check (`setImmediate`) wins.
   - `dns.lookup` uses libuv's thread pool (can saturate if hundreds of HTTP calls resolve hostnames);
     `dns.resolve4` uses async UDP sockets directly and does NOT use the thread pool.
   - `process.env.UV_THREADPOOL_SIZE` must be set BEFORE the first thread-pool-using call runs
     (ideally in the shell before `node app.js`, not halfway through a script).

9. Performance and security notes
   - On 8+ core servers with heavy file/crypto I/O, raising `UV_THREADPOOL_SIZE=8` can improve
     throughput, though CPU threads > physical cores adds context switching overhead.

10. Common follow-up questions
    Q1: Where do HTTP network sockets execute?
    A1: In the OS kernel (epoll/kqueue/IOCP), notified in the Poll phase—NOT in the 4-thread pool.
    Q2: Why did Node 11 change microtask draining?
    A2: Before Node 11, microtasks ran only between phases; Node 11+ drains nextTick and Promises
        after every individual macrotask callback to match browser HTML event-loop semantics.
    Q3: Does `fs.readFileSync` use the event loop?
    A3: No, it blocks the main thread synchronously inside V8/C++ until the kernel read finishes.

11. Mistakes to avoid
    - Claiming `setTimeout` runs inside V8 (timers are managed by Node/libuv, not V8 itself).
    - Forgetting `UV_THREADPOOL_SIZE` affects `fs`, `crypto`, `zlib`, and `dns.lookup`, not TCP sockets.

12. One-line answer
    Node's event loop cycles through timers, pending callbacks, poll (I/O), check (setImmediate),
    and close callbacks—draining nextTick and Promise microtasks in between—while libuv's 4-thread
    pool handles blocking OS tasks like fs, crypto, zlib, and dns.lookup.
*/


// ============================================================================
// QUESTION 4: process.nextTick vs setImmediate vs setTimeout vs Promise microtasks, with output prediction (Medium)
// ============================================================================

/*
1. Question title + difficulty
   process.nextTick vs setImmediate vs setTimeout vs Promise microtasks, with output prediction (Medium)

2. Why interviewers ask this
   Output-prediction questions immediately reveal whether you merely memorized definitions or truly
   understand execution priority inside Node.js.

3. What problem it solves
   Helps you place cleanup callbacks, deferred initialization, and non-blocking recursion in the right
   queue so critical initialization runs before I/O while heavy batch loops don't starve requests.

4. Explanation in simple English
   Think of priority order from highest (runs soonest) to lowest:
   1. Synchronous top-level code (Call Stack)
   2. `process.nextTick()` callbacks (Microtask queue 1 - Node internal priority)
   3. Promise `.then` / `queueMicrotask` / post-`await` (Microtask queue 2)
   4. Event Loop Macrotasks:
      - `setTimeout(fn, 0)` runs in the **Timers** phase.
      - `setImmediate(fn)` runs in the **Check** phase.
   Rule of thumb:
   - At top level: `setTimeout(fn, 0)` vs `setImmediate(fn)` order is **non-deterministic** (depends on
     how fast the process reached the 1ms mark before entering the loop).
   - Inside an I/O callback (`fs.readFile`, HTTP request): **Poll finishes -> Check runs next**, so
     `setImmediate` ALWAYS runs BEFORE `setTimeout(fn, 0)`!

5. Code: a complete working example with line-by-line comments
*/

function runTopLevelPriorityPrediction() {
  return new Promise((resolve) => {
    const order = [];

    order.push("1: Sync start");

    setTimeout(() => {
      order.push("setTimeout(0) [Timers phase]");
    }, 0);

    setImmediate(() => {
      order.push("setImmediate [Check phase]");
    });

    Promise.resolve().then(() => {
      order.push("4: Promise.then [Microtask queue]");
    });

    process.nextTick(() => {
      order.push("3: process.nextTick [Highest microtask queue]");
    });

    order.push("2: Sync end");

    // Wait briefly so both Timers and Check phases finish before returning log
    setTimeout(() => resolve(order), 25);
  });
}

function runInsideIoCallbackPrediction() {
  return new Promise((resolve) => {
    const order = [];

    // Trigger Poll phase using fs.readFile on this script itself
    fs.readFile(__filename, () => {
      setTimeout(() => {
        order.push("4: setTimeout(0) inside I/O [Next loop's Timers phase]");
        resolve(order);
      }, 0);

      setImmediate(() => {
        order.push("3: setImmediate inside I/O [Check phase right after Poll!]");
      });

      Promise.resolve().then(() => {
        order.push("2: Promise.then inside I/O");
      });

      process.nextTick(() => {
        order.push("1: process.nextTick inside I/O");
      });
    });
  });
}

/*
6. How it works internally / flow
   - Inside `fs.readFile` callback, Node is currently in the **Poll** phase.
   - As soon as the callback finishes:
     1. Drain `nextTick` -> logs "1: process.nextTick inside I/O".
     2. Drain `Promise` microtasks -> logs "2: Promise.then inside I/O".
     3. Poll phase completes -> Event loop moves forward to **Check** phase -> `setImmediate` runs!
     4. Loop wraps around to next iteration -> **Timers** phase -> `setTimeout(0)` runs!

7. Expected output
   - Top level: Sync start -> Sync end -> nextTick -> Promise.then -> (setTimeout vs setImmediate varies)
   - Inside I/O: Strictly deterministic: nextTick -> Promise.then -> setImmediate -> setTimeout(0).

8. Edge cases and gotchas
   - What if a Promise callback calls `process.nextTick`, and `nextTick` resolves a Promise? Node
     finishes the entire `nextTick` queue first, then drains `Promise` microtasks, repeating if needed.
   - Beware `await nonPromise`: `await 42` still yields until the Promise microtask checkpoint!
   - `setImmediate` inside `setTimeout` still runs in the same loop iteration's Check phase.

9. Performance and security notes
   - Use `process.nextTick` sparingly (e.g., emitting an `'error'` event before returning an object
     so callers can attach `.on('error')` on the next line). Overusing it starves I/O.

10. Common follow-up questions
    Q1: Why are `nextTick` and `setImmediate` ironically named backwards?
    A1: Legacy naming from early Node versions: `nextTick` actually fires immediately after the
        current operation (before the next loop tick), while `setImmediate` fires on the next Check phase.
    Q2: What does `queueMicrotask(fn)` do relative to `Promise.resolve().then(fn)`?
    A2: Both enqueue into the exact same V8 microtask queue in FIFO order.
    Q3: Why is top-level `setTimeout(0)` vs `setImmediate` non-deterministic?
    A3: `setTimeout(0)` converts `0` to `1ms`. If Node takes <1ms to reach Timers, Poll->Check runs
        first (`setImmediate`); if process startup took >=1ms, Timers runs first (`setTimeout`).

11. Mistakes to avoid
    - Guessing `Promise.then` beats `process.nextTick` in Node.js (nextTick always runs first).
    - Claiming `setTimeout(0)` ALWAYS runs before `setImmediate`.

12. One-line answer
    Synchronous code runs first, followed by `process.nextTick`, then Promise microtasks, and inside
    an I/O callback `setImmediate` (Check phase) always runs before `setTimeout(0)` (next Timers phase).
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q3: libuv Thread Pool Demo (5 pbkdf2 calls, default pool = 4) ===");
  const poolTimings = await demonstrateThreadPoolBehavior();
  console.log("Thread pool timings:", poolTimings);
  console.log("Safe yield:", await starveNextTickDemo());

  console.log("\n=== Q4: Output Prediction Demos ===");
  console.log("Top-level order:", await runTopLevelPriorityPrediction());
  console.log("Inside I/O callback order (deterministic):", await runInsideIoCallbackPrediction());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
