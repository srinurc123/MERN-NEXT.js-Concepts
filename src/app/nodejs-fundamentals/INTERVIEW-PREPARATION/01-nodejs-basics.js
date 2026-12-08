/**
 * File: 01-nodejs-basics.js
 * Topics Covered: Node.js Runtime Architecture, V8 Engine, libuv, Browser JS vs Node.js, Globals & process
 * Node.js Version: Works on Node.js 18+ (tested on Node.js v22.14.0)
 *
 * Questions in this file:
 * (1) What is Node.js, what is V8, and why is it single-threaded yet scalable
 * (2) Node.js vs browser JavaScript: runtime differences, global objects and process
 */

"use strict";

const os = require("node:os");
const crypto = require("node:crypto");

// ============================================================================
// QUESTION 1: What is Node.js, what is V8, and why is it single-threaded yet scalable (Easy)
// ============================================================================

/*
1. Question title + difficulty
   What is Node.js, what is V8, and why is it single-threaded yet scalable? (Easy)

2. Why interviewers ask this
   Interviewers want to verify that you understand the difference between a programming language
   (JavaScript), a JS engine (V8), and a server runtime (Node.js), and that you know WHY
   non-blocking I/O scales without spawning one OS thread per connection.

3. What problem it solves
   Traditional thread-per-request servers (e.g., older Apache/Java setups) allocate ~1-2 MB of stack
   memory per thread and spend CPU time context-switching while threads sit idle waiting for
   databases or sockets. Node.js handles thousands of concurrent I/O connections using one JS
   event loop plus OS-level asynchronous I/O (epoll/kqueue/IOCP via libuv).

4. Explanation in simple English
   Step 1: JavaScript itself has no built-in way to read disk files or open network sockets.
   Step 2: V8 is Google's C++ engine (built for Chrome) that compiles JS into fast machine code.
   Step 3: Node.js wraps V8 together with libuv (a C library providing an event loop and thread pool)
           and C++ bindings so JS can talk to the OS filesystem, network, and timers.
   Step 4: Only YOUR JavaScript code runs on a single main thread. Slow I/O work is handed off to
           the OS kernel or libuv's worker threads (default size 4), and a callback runs when ready.
   Step 5: Because the main thread never sits idle waiting for I/O, one process serves many clients.

5. Code: a complete working example with line-by-line comments
   - Wrong way vs right way demo comparing blocking CPU/sync delays vs non-blocking async work.
*/

// WRONG WAY (for servers): Blocking work stalls the single main JS thread for everyone.
function simulateBlockingWork(ms) {
  const end = Date.now() + ms; // Compute future timestamp
  while (Date.now() < end) {
    // Busy-wait freezes the entire event loop; no other request can run!
  }
  return `Blocked main thread for ${ms}ms`;
}

// RIGHT WAY: Non-blocking asynchronous APIs let other work continue while waiting.
function runConcurrentAsyncTasks() {
  return new Promise((resolve) => {
    const start = Date.now(); // Track total wall-clock elapsed time

    // Start two async I/O-like operations concurrently using libuv's crypto thread pool
    const taskA = new Promise((done) => {
      crypto.pbkdf2("secretA", "salt", 20000, 32, "sha256", () => {
        done(`Task A finished at +${Date.now() - start}ms`);
      });
    });

    const taskB = new Promise((done) => {
      crypto.pbkdf2("secretB", "salt", 20000, 32, "sha256", () => {
        done(`Task B finished at +${Date.now() - start}ms`);
      });
    });

    // Both tasks run in parallel inside libuv's thread pool while the JS thread stays free!
    Promise.all([taskA, taskB]).then((results) => {
      resolve({ results, totalMs: Date.now() - start });
    });
  });
}

/*
6. How it works internally / flow
   JS Call -> Node.js C++ Binding -> libuv:
   - Network I/O (HTTP/TCP sockets): registered with OS kernel (epoll on Linux, kqueue on macOS,
     IOCP on Windows). Zero threads spent waiting.
   - File system / DNS lookup / crypto.pbkdf2 / zlib: delegated to libuv's 4-thread pool
     (configurable via UV_THREADPOOL_SIZE up to 1024).
   - Once complete, libuv queues the callback onto the Event Loop so V8 runs it on the main thread.

7. Expected output
   Prints V8 version, thread pool proof where Task A and Task B run in parallel on libuv worker
   threads, plus a comparison against blocking synchronous execution.

8. Edge cases and gotchas
   - "Node.js is single-threaded" is slightly imprecise: YOUR JS runs on one thread, while libuv
     runs a worker pool and V8 runs background GC/JIT threads.
   - CPU-heavy loops (image resize, huge JSON.parse, tight crypto sync loops) DO block the event
     loop and freeze all concurrent users.
   - Default UV_THREADPOOL_SIZE is 4; heavy fs/crypto workloads can starve DNS lookups unless increased.

9. Performance and security notes
   - Keep main-thread synchronous work under a few milliseconds per request.
   - Never expose sync APIs (fs.readFileSync, crypto.pbkdf2Sync) inside HTTP request handlers—an
     attacker can cause a Denial of Service (DoS) by stalling the single event loop.

10. Common follow-up questions
    Q1: If Node.js uses a thread pool, why don't we have race conditions in JS variables?
    A1: Only one JS callback executes at a time on the V8 main thread; worker threads never mutate
        your main JS heap objects directly.
    Q2: When is Node.js a bad choice?
    A2: Heavy CPU-bound processing (video encoding, ML inference) unless offloaded to worker_threads
        or external microservices.
    Q3: What can libuv do WITHOUT using its thread pool?
    A3: TCP/UDP sockets, HTTP servers, pipes, and timers use OS kernel async notifications directly.

11. Mistakes to avoid
    - Calling Node.js a programming language or framework.
    - Saying "Node creates no threads at all."
    - Confusing V8 (JS engine) with libuv (event loop & OS async abstraction).

12. One-line answer
    Node.js is a JavaScript runtime built on Chrome's V8 engine and libuv; it executes JS on a single
    thread while offloading I/O to the OS kernel and libuv's thread pool so one process scales to
    thousands of concurrent connections.
*/


// ============================================================================
// QUESTION 2: Node.js vs browser JavaScript: runtime differences, global objects and process (Easy)
// ============================================================================

/*
1. Question title + difficulty
   Node.js vs browser JavaScript: runtime differences, global objects and process (Easy)

2. Why interviewers ask this
   Candidates often assume JS works identically everywhere. Interviewers test whether you know
   what APIs come from ECMAScript vs the host environment, and how to access OS/process controls.

3. What problem it solves
   Knowing host boundaries prevents classic bugs like referencing `window` or `document` in SSR/API
   code, or accidentally leaking server `process.env` secrets into frontend bundles.

4. Explanation in simple English
   Step 1: Both environments share the core ECMAScript language (Array, Map, Promise, async/await).
   Step 2: Browser JS provides Web APIs (`window`, `document`, DOM, `localStorage`, cookies, WebGL)
           and runs inside a strict security sandbox with CORS and no raw disk/socket access.
   Step 3: Node.js removes the DOM (`window`/`document` are undefined) and provides `global` (and
           cross-runtime `globalThis`), `process`, `Buffer`, and built-in OS modules (`fs`, `http`).
   Step 4: Modern Node.js (v18+) also includes standard Web APIs like `fetch`, `URL`, `TextEncoder`,
           `AbortController`, and `crypto.subtle` to bridge the gap.

5. Code: a complete working example with line-by-line comments
*/

function inspectRuntimeEnvironment() {
  // Check whether browser DOM globals exist (always false in standard Node.js)
  const hasWindow = typeof window !== "undefined";
  const hasDocument = typeof document !== "undefined";

  // `global` is Node-specific; `globalThis` works everywhere (ES2020 standard across Node & browsers)
  const sameGlobalRef = global === globalThis;

  // `process` exposes Node runtime info, CLI arguments, env vars, and lifecycle hooks
  const runtimeInfo = {
    nodeVersion: process.version, // e.g., v22.14.0
    v8Version: process.versions.v8, // Embedded V8 engine version
    platform: process.platform, // win32, linux, darwin
    pid: process.pid, // OS Process ID
    cwd: process.cwd(), // Current working directory
    cpuCores: os.cpus().length, // Host logical CPU count
    hasFetchBuiltIn: typeof globalThis.fetch === "function", // True in Node 18+
  };

  return { hasWindow, hasDocument, sameGlobalRef, runtimeInfo };
}

// WRONG WAY vs RIGHT WAY when writing shared/isomorphic code:
// WRONG WAY: `if (window.location)` -> throws ReferenceError: window is not defined in Node!
// RIGHT WAY: `typeof window !== "undefined"` or use `globalThis`.
function safeGetGlobalObject() {
  return globalThis; // Safe in Node.js, Chrome, Safari, Deno, Bun, and Web Workers
}

/*
6. How it works internally / flow
   When Node starts:
   1. Boots C++ environment and creates a V8 Isolate + Context.
   2. Populates `globalThis` / `global` with timers, console, Buffer, process, URL, fetch (v18+).
   3. Reads `process.argv` and OS environment variables (`process.env`) from the host OS.
   4. Executes your entrypoint module inside either the CommonJS wrapper or ESM loader.

7. Expected output
   Shows `hasWindow: false`, `hasDocument: false`, `sameGlobalRef: true`, plus Node/V8 versions,
   OS platform, CPU count, and concurrent libuv timing output.

8. Edge cases and gotchas
   - `process.env` values are ALWAYS strings (`PORT="3000"`, `DEBUG="false"` is truthy unless parsed!).
   - In ES Modules (`import`), `__dirname` and `__filename` do not exist by default (use
     `import.meta.dirname` in Node 20.11+ or `fileURLToPath(import.meta.url)`).
   - `setTimeout` returns a `Timeout` object in Node.js (with `.unref()` / `.ref()`), whereas in
     browsers it returns a numeric ID.

9. Performance and security notes
   - Never dump `process.env` into API responses or frontend config without explicit allowlisting.
   - `process.memoryUsage()` (`rss`, `heapUsed`, `external`) helps detect server memory leaks early.

10. Common follow-up questions
    Q1: What is `globalThis` and why was it added?
    A1: Added in ES2020 so library code gets one standard global reference instead of checking
        `window` vs `global` vs `self`.
    Q2: What happens if you modify `global.foo = 1` in one Node file?
    A2: Every module in that process shares it, creating hidden global coupling—avoid mutating `global`.
    Q3: Does Node.js enforce CORS when making outbound `fetch()` requests?
    A3: No! CORS is a browser security restriction; Node-to-API server calls bypass CORS.

11. Mistakes to avoid
    - Using `window` directly in SSR/Node utilities without `typeof window !== "undefined"`.
    - Assuming `process.env.FEATURE_ENABLED === true` works (env vars are always strings).
    - Expecting `localStorage` in Node.js (use files, memory, or Redis/DB instead).

12. One-line answer
    Browser JavaScript runs in a sandbox with `window` and the DOM under CORS rules, whereas Node.js
    has no DOM and exposes OS-level globals like `global`, `process`, `Buffer`, and `fs`.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q1: Non-Blocking Concurrency Demo ===");
  const t0 = Date.now();
  const blockMsg = simulateBlockingWork(25);
  console.log("Blocking demo:", blockMsg, `(main thread frozen ~${Date.now() - t0}ms)`);

  const concurrent = await runConcurrentAsyncTasks();
  console.log("Concurrent libuv tasks:", concurrent.results, `total=${concurrent.totalMs}ms`);

  console.log("\n=== Q2: Runtime & Global Differences ===");
  console.log("Inspect:", inspectRuntimeEnvironment());
  console.log("Safe globalThis type:", typeof safeGetGlobalObject());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
