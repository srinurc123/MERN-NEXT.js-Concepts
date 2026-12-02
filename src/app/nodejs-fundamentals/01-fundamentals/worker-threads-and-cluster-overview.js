/**
 * 1. CONCEPT NAME
 * CPU Offloading & Multi-Core Scaling Overview (`worker_threads`, `cluster`, `child_process`)
 *
 * 2. WHAT IS IT?
 * High-level comparison of Node's three built-in tools when ONE single-threaded
 * Event Loop isn't enough:
 * - `node:worker_threads`: Run CPU-heavy JS (image processing, crypto, PDF/CSV parsing)
 *   on separate JS threads sharing memory cleanly without blocking the main Event Loop.
 * - `node:cluster`: Fork multiple copies of your HTTP server across all CPU cores sharing
 *   the same port (built-in multi-core scaling).
 * - `node:child_process` (`spawn`/`execFile`): Run external OS commands/binaries (Python, ffmpeg, git).
 *
 * 3. WHY DO WE NEED IT?
 * Node's single Event Loop handles thousands of concurrent I/O requests easily, BUT one
 * 2-second synchronous CPU loop freezes ALL users on that server! Knowing when to reach for
 * Worker Threads vs Cluster vs Child Process is a classic 1-year interview question.
 *
 * 4. REAL-LIFE ANALOGY
 * - Event Loop: One fast waiter taking orders while the kitchen cooks (I/O).
 * - `worker_threads`: Calling a specialist chef in the back to grind spices so the waiter keeps taking orders.
 * - `cluster`: Opening 4 identical checkout counters for 4 CPU cores sharing one entrance line.
 */

const os = require("node:os");
const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");

if (isMainThread) {
  console.log(`Main thread (CPU cores available: ${os.availableParallelism ? os.availableParallelism() : os.cpus().length})`);

  // Practical Demo: Offload CPU work to a Worker Thread using this same file!
  const worker = new Worker(__filename, { workerData: { n: 1000000 } });
  worker.on("message", (sum) => {
    console.log("Worker finished CPU sum without blocking main thread:", sum);
  });
  worker.on("error", (err) => console.error("Worker error:", err));

  console.log("Main thread continues handling other events immediately!");
} else {
  // Runs in background Worker Thread (separate V8 isolate + event loop)
  let sum = 0;
  for (let i = 1; i <= workerData.n; i++) sum += i;
  parentPort.postMessage(sum);
}

/*
 * 5. INTERVIEW COMPARISON CHEAT SHEET
 * - CPU-heavy JS inside Node (encryption, large JSON/CSV compute) -> `worker_threads`
 * - Utilizing all 8 CPU cores for an HTTP server -> `cluster` (or process manager like PM2)
 * - Running external CLI tools (`ffmpeg`, `python3`, shell scripts) -> `child_process` (`execFile`/`spawn`)
 */
