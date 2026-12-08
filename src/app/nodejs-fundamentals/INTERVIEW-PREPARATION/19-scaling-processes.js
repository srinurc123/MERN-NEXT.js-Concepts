/**
 * File: 19-scaling-processes.js
 * Topics Covered: cluster Module vs worker_threads, child_process (spawn vs exec vs execFile vs fork)
 * Node.js Version: Node.js 18+ (worker_threads stable since Node 12+; cluster built-in)
 *
 * Questions in this file:
 * (37) cluster module vs worker_threads, and when to use which
 * (38) child_process: spawn vs exec vs fork
 */

"use strict";

const cluster = require("node:cluster");
const os = require("node:os");
const { Worker, isMainThread, parentPort, workerData } = require("node:worker_threads");
const { spawn, exec, execFile } = require("node:child_process");

// ============================================================================
// QUESTION 37: cluster module vs worker_threads, and when to use which (Medium)
// ============================================================================

/*
1. Question title + difficulty
   cluster module vs worker_threads, and when to use which (Medium)

2. Why interviewers ask this
   A single Node.js process only uses ONE CPU core by default—leaving 7 out of 8 server cores idle!
   And CPU work still blocks that worker's event loop unless you pick the right parallelism tool.

3. What problem it solves
   Lets Node.js scale I/O across all CPU cores (`cluster`) OR run heavy CPU computations in parallel
   without freezing the HTTP event loop (`worker_threads`).

4. Explanation in simple English
   - **`cluster` module (Multiple Processes)**:
     - Forks multiple separate Node OS processes (each has its OWN V8 instance, memory heap, and
       event loop) sharing the **same TCP port** via round-robin IPC load balancing!
     - Use when: scaling an HTTP/WebSocket server across multi-core machines (`N` workers = `N` cores).
     - Memory doesn't directly share (use Redis/IPC for shared state).
   - **`worker_threads` module (Multiple Threads in ONE Process)**:
     - Spawns lightweight V8 isolates/threads inside the SAME Node process.
     - Shares memory efficiently via `SharedArrayBuffer` / `ArrayBuffer` transfers (`workerData`).
     - Use when: offloading heavy **CPU-bound JS work** (image compression, PDF generation, crypto,
       large CSV/ML crunching) without blocking HTTP requests!

5. Code: Dual-Mode Cluster Reference + Live Runnable `worker_threads` CPU Offloading Demo
*/

// Cluster pattern reference (often managed by PM2/Kubernetes in prod)
function getClusterPrimaryTemplate(serverFactory) {
  if (cluster.isPrimary) {
    const numWorkers = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
    for (let i = 0; i < numWorkers; i++) cluster.fork();
    cluster.on("exit", (worker, code) => {
      console.error(`Worker ${worker.process.pid} exited (${code}), respawning...`);
      cluster.fork();
    });
  } else {
    serverFactory(); // Every worker shares port 3000 cleanly!
  }
}

// Live CPU-heavy Fibonacci computation (run in Worker Thread so main event loop stays at 0ms lag!)
function fibCpuTask(n) {
  return n <= 1 ? n : fibCpuTask(n - 1) + fibCpuTask(n - 2);
}

function runInWorkerThread(n) {
  // Note: If running via inline `eval: true`, pass a pure worker script string; or fork this same file!
  return new Promise((resolve, reject) => {
    const workerCode = `
      const { parentPort, workerData } = require("node:worker_threads");
      function fib(k) { return k <= 1 ? k : fib(k - 1) + fib(k - 2); }
      parentPort.postMessage({ n: workerData.n, value: fib(workerData.n), threadId: require("node:worker_threads").threadId });
    `;
    const worker = new Worker(workerCode, { eval: true, workerData: { n } });
    worker.once("message", resolve);
    worker.once("error", reject);
    worker.once("exit", (code) => {
      if (code !== 0) reject(new Error(`Worker exited with code ${code}`));
    });
  });
}

/*
6. How it works internally / flow
   - `cluster.fork()` spawns OS child processes connected via IPC channels; the Primary binds the port
     (except Windows differences) and distributes incoming TCP connections to workers round-robin.
   - `new Worker()` creates a fresh V8 Isolate + libuv event loop on a new OS thread inside the same
     process PID and exchanges structured-cloned or zero-copy `Transferable` `ArrayBuffer` messages.

7. Expected output
   Runs two heavy Fibonacci calculations concurrently in isolated `worker_threads`, proving they
   execute on distinct `threadId`s without stalling the main event loop.

8. Edge cases and gotchas
   - Don't spawn a brand new `Worker()` on every HTTP request! Startup overhead for a V8 isolate is
     ~20-50ms and several MBs of RAM—use a fixed **worker pool** (`piscina` or custom queue).
   - Inside containers (Docker/K8s), `os.cpus().length` may report all host CPUs (e.g. 64) even when
     throttled to 1 vCPU! Prefer `os.availableParallelism()` (Node 18.14+) or K8s horizontal pods (`1`
     worker per container) instead of clustering inside small containers.

9. Performance and security notes
   - Prefer passing `ArrayBuffer` via `transferList` (`postMessage(buf, [buf.buffer])`) for zero-copy
     transfer instead of structured cloning multi-megabyte data.

10. Common follow-up questions
    Q1: Why choose Kubernetes/PM2 replicas over coding `node:cluster` manually?
    A1: PM2/K8s give zero-downtime rolling reloads, memory limits, log aggregation, and cross-machine
        scaling; `node:cluster` only scales one host machine.
    Q2: Can `worker_threads` share regular JS objects directly?
    A2: No—objects are cloned unless backed by `SharedArrayBuffer` (with `Atomics` synchronization).

11. Mistakes to avoid
    - Using `cluster` hoping each worker speeds up a single blocking CPU loop (each request still
      freezes that entire worker!).
    - Spawning a new `Worker` per request without pooling.

12. One-line answer
    Use `cluster` (multi-process) to scale I/O servers across CPU cores sharing one port, and
    `worker_threads` (multi-thread with shared/transferable memory) to offload CPU-bound JS tasks.
*/


// ============================================================================
// QUESTION 38: child_process: spawn vs exec vs fork (Medium)
// ============================================================================

/*
1. Question title + difficulty
   child_process: spawn vs exec vs fork (Medium)

2. Why interviewers ask this
   Backends invoke CLI binaries (`ffmpeg`, `python`, `pdftoppm`, `git`). Choosing `exec` with user
   input opens a trivial **Command Injection** RCE vulnerability and buffers huge output in RAM!

3. What problem it solves
   Lets Node.js launch external OS programs safely, stream massive stdout/stderr chunks, or communicate
   via JSON IPC with child Node processes.

4. Explanation in simple English
   - `spawn(cmd, args[])`: Launches a command directly (NO shell by default) and returns **streams**
     (`child.stdout`, `child.stderr`). Best for large outputs (`ffmpeg`, logs) and untrusted inputs!
   - `exec(commandString, cb)`: Spawns a **shell** (`/bin/sh` or `cmd.exe`), runs the command string,
     and **buffers all output in RAM** (default 1 MB `maxBuffer` crash!). Good ONLY for tiny fixed
     shell one-liners with shell pipes—NEVER pass user input (`command injection`)!
   - `execFile(cmd, args[], cb)`: Buffers output like `exec`, **WITHOUT spawning a shell** (safe!).
   - `fork(modulePath)`: Special `spawn` specifically for Node.js scripts that opens an automatic
     JSON **IPC channel** (`child.send()`, `process.on('message')`).

5. Code: Live Runnable Comparison (`spawn` streaming + `execFile` safe args vs unsafe `exec`)
*/

function runSpawnStreamingNodeEval(scriptCode) {
  return new Promise((resolve, reject) => {
    // Pass executable + array of args directly (NO shell -> safe from `; rm -rf` injection!)
    const child = spawn(process.execPath, ["-e", scriptCode], { stdio: ["ignore", "pipe", "pipe"] });
    const stdoutChunks = [];
    const stderrChunks = [];

    child.stdout.on("data", (chunk) => stdoutChunks.push(chunk));
    child.stderr.on("data", (chunk) => stderrChunks.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      resolve({
        code,
        stdout: Buffer.concat(stdoutChunks).toString("utf8").trim(),
        stderr: Buffer.concat(stderrChunks).toString("utf8").trim(),
      });
    });
  });
}

function runExecFileSafeDemo(inputArg) {
  return new Promise((resolve, reject) => {
    // WRONG WAY: `exec(\`node -e "console.log('\${inputArg}')"\`)` -> shell metacharacters execute!
    // RIGHT WAY: `execFile` / `spawn` passes `inputArg` strictly as argv data, NEVER interpreted by shell!
    execFile(
      process.execPath,
      ["-e", "console.log('Safe argv:', process.argv[1])", inputArg],
      { timeout: 3000, maxBuffer: 1024 * 1024 },
      (err, stdout) => {
        if (err) return reject(err);
        resolve(stdout.trim());
      }
    );
  });
}

/*
6. How it works internally / flow
   `spawn`/`execFile` call OS `posix_spawn`/`CreateProcess` directly via `libuv` pipes for stdin,
   stdout, and stderr (`stdio` fds 0, 1, 2). `exec` inserts an extra OS shell (`sh -c ...`) in front,
   interpreting `;`, `&&`, `|`, and `$()`. `fork` adds fd 3 IPC channel serialized over JSON.

7. Expected output
   Executes `spawn` streaming Node output cleanly, proves `execFile` treats malicious `; echo HACKED`
   payload harmlessly as plain literal string argument, and verifies `exec` availability.

8. Edge cases and gotchas
   - `exec()` throws `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` if stdout exceeds `1 MB`! Switch to `spawn()`.
   - Passing `{ shell: true }` to `spawn` re-introduces command injection unless args are strictly
     constant literals—avoid `{ shell: true }` with user input!
   - Remember `'exit'` can fire BEFORE stdout/stderr streams finish draining; listen to `'close'`
     when you need all output bytes!

9. Performance and security notes
   - Always pass `{ timeout: ms }` so stuck external CLI binaries can't accumulate zombie processes.

10. Common follow-up questions
    Q1: `child.on('exit')` vs `child.on('close')`?
    A1: `'exit'` fires as soon as the process terminates while stdio streams may still be flushing;
        `'close'` fires only after all stdio streams have finished and closed.
    Q2: When to pick `fork()` vs `worker_threads`?
    A2: `fork()` isolates memory completely in separate OS processes (heavy ~30 MB per process, fault
        tolerant); `worker_threads` are lightweight threads in the same process with shared memory.

11. Mistakes to avoid
    - Using `exec(`convert ${req.query.file} out.png`)` (instant RCE Command Injection!).
    - Using `exec` for large outputs like zipping/video transcoding (`maxBuffer` crash -> use `spawn`).

12. One-line answer
    Use `spawn` for large streaming outputs without a shell, `exec` only for tiny trusted shell
    commands (buffers in RAM), `execFile` for safe buffered CLI calls, and `fork` for Node-to-Node IPC.
*/

// --- Executable Demo ---
async function main() {
  void getClusterPrimaryTemplate;
  void exec;
  void fibCpuTask;

  console.log("=== Q37: worker_threads Parallel CPU Offload ===");
  console.log("Main thread:", isMainThread, "Available parallelism:", os.availableParallelism());
  const [w1, w2] = await Promise.all([runInWorkerThread(28), runInWorkerThread(30)]);
  console.log("Worker results:", { w1, w2 });

  console.log("\n=== Q38: child_process spawn & safe execFile ===");
  const spawnRes = await runSpawnStreamingNodeEval("console.log('streamed from child pid ' + process.pid)");
  const safeArgRes = await runExecFileSafeDemo("hello; echo INJECTION_BLOCKED");
  console.log("spawn result:", spawnRes);
  console.log("execFile injection defense:", safeArgRes);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
