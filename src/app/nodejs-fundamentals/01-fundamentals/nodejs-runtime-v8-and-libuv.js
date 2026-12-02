// ============================================================
// 1. CONCEPT NAME: Node.js Runtime, V8 Engine, and Libuv Basics
// ============================================================

/*
2. WHAT IS IT?
The Node.js Runtime is made of three key parts working together:
1. **V8 Engine** (C++): Google's engine that compiles and runs your JavaScript code.
2. **Libuv** (C library): Handles the **Event Loop**, async OS networking, and a
   background **Thread Pool** (default 4 threads) for tasks like file I/O & crypto.
3. **Node Core Bindings & APIs**: Built-in modules (`fs`, `http`, `crypto`) that
   connect your JavaScript calls to V8 and Libuv.

3. WHY DO WE NEED IT?
V8 alone only knows pure JavaScript—it has no idea how to open a file, listen on
port 3000, or run `setTimeout`. Libuv + Core Bindings give JS those superpowers.

4. WHAT PROBLEM DOES IT SOLVE?
Lets single-threaded JavaScript perform slow file/network/DNS operations without
freezing while waiting for the operating system.

5. SIMPLE REAL-LIFE ANALOGY
In a restaurant:
- **V8** is the Head Chef (executes JS recipes one step at a time).
- **Libuv** is the Kitchen Manager + 4 Prep Cooks (Thread Pool) who handle slow
  oven/delivery tasks in the background and ring the bell when ready.

6. BASIC SYNTAX
// Your JS runs in V8 -> `fs.readFile` / `crypto.pbkdf2` goes to Libuv -> callback returns!
const crypto = require("crypto");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const crypto = require("crypto");

// Example 1 (Simple): Inspecting V8 + Libuv Versions Bundled Inside Node
console.log("V8 version:", process.versions.v8);
console.log("Libuv version:", process.versions.uv);

// Example 2 (Real Node.js Usage): Observing Libuv Thread Pool (Async Crypto Hashing)
const start = Date.now();
for (let i = 1; i <= 4; i++) {
  crypto.pbkdf2("sample-pass", "salt", 20000, 32, "sha256", () => {
    console.log(`Task ${i} finished in ${Date.now() - start}ms`);
  });
}
console.log("Main V8 thread is already free before crypto finishes!");

/*
8. LINE-BY-LINE EXPLANATION
- `process.versions.v8` and `.uv` print exact bundled versions of V8 and Libuv.
- `crypto.pbkdf2` (async CPU work) is offloaded by Libuv onto its 4-thread pool.
- Notice `"Main V8 thread is already free..."` prints BEFORE any `Task i` finishes!

9. EXPECTED OUTPUT
V8 version: <version>
Libuv version: <version>
Main V8 thread is already free before crypto finishes!
Task 1..4 finished in ~XXms (all 4 finish around the same time in parallel!)

10. HOW NODE.JS EXECUTES THIS
V8 runs the `for` loop immediately, handing 4 hashing jobs to Libuv's C++ thread
pool. As each background thread finishes, Libuv queues its callback back to V8
via the Event Loop.

11. COMMON MISTAKES
- Mistake: Thinking Node.js has ZERO extra threads anywhere.
  Reality: Your **JS execution** is single-threaded, while Libuv uses a small C++
  thread pool (default `UV_THREADPOOL_SIZE=4`) under the hood for file/crypto work.

12. WHEN TO USE IT IN REAL PROJECTS
Always prefer async `fs`/`crypto` APIs so Libuv handles them off the main V8 thread.

13. IMPORTANT INTERVIEW POINTS
1. What are V8 and Libuv? V8 executes JS; Libuv provides the Event Loop and async I/O + thread pool.
2. What is the default Libuv thread pool size? **4 threads** (configurable via `UV_THREADPOOL_SIZE`).

14. QUICK REVISION NOTES
- Node.js = V8 (JS engine) + Libuv (Event Loop + Thread Pool) + Core APIs.
- JS runs on 1 main thread; Libuv offloads heavy file/crypto tasks.
- Network I/O (HTTP sockets) uses OS non-blocking kernels directly, not the 4-thread pool!

15. PRACTICE EXERCISES
1. Print `process.versions` to inspect OpenSSL, V8, and Libuv versions.
2. Run 5 `crypto.pbkdf2` calls instead of 4 and notice the 5th waits for a pool thread!
*/
