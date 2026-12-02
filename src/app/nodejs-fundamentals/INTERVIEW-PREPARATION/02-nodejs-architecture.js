// ============================================================
// NODE.JS INTERVIEW PREP: 02 - Node.js Architecture
// ============================================================

/*
Q1. Explain Node.js Architecture (V8, Libuv, Single Thread, and Thread Pool).
- Difficulty: Medium
- What interviewer expects: Clear mental model—1 JS thread + V8 + Libuv Event Loop + Libuv thread pool (4 threads).
- Approach: Explain V8 -> Libuv Event Loop & OS async I/O -> Libuv thread pool for fs/crypto.
- Step-by-step: Incoming requests hit the single JS thread. Fast JS runs immediately; network I/O uses OS non-blocking sockets, while `fs`/heavy `crypto` use Libuv's 4-thread pool. Callbacks return via Event Loop.
- Common Mistake: Saying "Node.js has zero threads anywhere" (JS execution is single-threaded; Libuv uses a 4-thread C++ pool for file/crypto/DNS lookup tasks!).
- Short Interview Answer: "Node.js runs your JavaScript on a single main thread using the V8 engine. Slow I/O tasks are handed off to Libuv—network I/O uses OS async APIs, while file I/O and crypto use Libuv's background thread pool (default 4 threads)—and the Event Loop executes their callbacks back on the main thread when ready."
*/

/*
Q2. Explain Synchronous vs Asynchronous and Blocking vs Non-Blocking operations.
- Difficulty: Easy / Medium
- What interviewer expects: Clear distinction + practical `readFileSync` vs `readFile` example.
- Common Mistake: Using `fs.readFileSync` inside HTTP routes without realizing it blocks every connected user.
- Short Interview Answer: "Synchronous/blocking operations pause the main thread until finished (like `fs.readFileSync`), freezing other users. Asynchronous/non-blocking operations (like `fs.promises.readFile`) offload work to Libuv and let Node keep serving other requests immediately, handling the result later."
*/
const fs = require("node:fs");
console.log("Q2 sync chars:", fs.readFileSync(__filename, "utf8").length);

/*
Q3. What is the Node.js Module Wrapper Function?
- Difficulty: Medium
- What interviewer expects: Knowing the 5-parameter CommonJS wrapper `(exports, require, module, __filename, __dirname)`.
- Short Interview Answer: "Before executing a CommonJS file, Node wraps it in a 5-argument function `(exports, require, module, __filename, __dirname)`. That keeps top-level variables private to the file and injects those 5 helpers automatically."
*/
console.log("Q3 wrapper args count:", arguments.length); // 5!

/*
Q4. What is Event-Driven Architecture in Node.js?
- Difficulty: Easy
- What interviewer expects: Producers emit events, listeners react asynchronously/synchronously (`EventEmitter`).
- Short Interview Answer: "Event-driven architecture means Node reacts to named events like HTTP `'request'` or stream `'data'` instead of polling continuously. Core Node objects extend `EventEmitter` so listeners run whenever events fire."
*/
