// ============================================================
// 1. CONCEPT NAME: The `process` Core Object Overview
// ============================================================

/*
2. WHAT IS IT?
`process` is a global Node.js object (also importable via `require("node:process")`)
that gives information about, and control over, the currently running Node.js
process—such as CLI arguments (`process.argv`), environment variables (`process.env`),
working directory (`process.cwd()`), process ID (`process.pid`), and exiting (`process.exit()`).
(See folder `12-process-and-environment/` for full deep coverage!)

3. WHY DO WE NEED IT?
Lets Node scripts read config from environment variables, accept CLI inputs,
track memory/uptime, and shut down cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Connects your JavaScript code to the running OS process lifecycle and environment.

5. SIMPLE REAL-LIFE ANALOGY
The dashboard inside a car: shows speed/fuel (`memoryUsage`, `uptime`), lets you
read trip inputs (`argv`), and has the ignition off switch (`process.exit`).

6. BASIC SYNTAX
console.log(process.pid, process.cwd(), process.argv, process.env.NODE_ENV);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const process = require("node:process");

// Example 1 (Simple): Inspecting Running Process Metadata
console.log("PID:", process.pid);
console.log("Working directory:", process.cwd());
console.log("Uptime (sec):", process.uptime().toFixed(3));

// Example 2 (Real Node.js Usage): Checking Heap Memory Usage in MB
const mem = process.memoryUsage();
console.log("RSS memory (MB):", (mem.rss / 1024 / 1024).toFixed(2));
console.log("Heap used (MB):", (mem.heapUsed / 1024 / 1024).toFixed(2));

/*
8. LINE-BY-LINE EXPLANATION
- `process.pid` is the OS Process ID assigned to this `node` run.
- `process.cwd()` is the terminal directory where `node` was started.
- `process.memoryUsage()` returns memory metrics (`rss`, `heapTotal`, `heapUsed`).

9. EXPECTED OUTPUT
PID: <number>
Working directory: <path>
Uptime (sec): 0.0xx
RSS memory (MB): xx.xx
Heap used (MB): x.xx

10. HOW NODE.JS EXECUTES THIS
Node exposes `process` (an `EventEmitter`!) as a bridge to OS process controls.

11. COMMON MISTAKES
- Mistake: Confusing `process.cwd()` (where `node` command was RUN from) with
  `__dirname` (the folder where THIS `.js` file actually lives)!

12. WHEN TO USE IT IN REAL PROJECTS
Health-check endpoints (`uptime`, `memoryUsage`), reading `process.env.PORT`,
CLI args (`process.argv`), and `SIGINT`/`SIGTERM` graceful shutdown.

13. IMPORTANT INTERVIEW POINTS
1. `process.cwd()` vs `__dirname`: `cwd()` is the terminal working directory when
   launching Node; `__dirname` is always the directory containing the current file.
2. What exit code means success vs failure? `0` = success; non-zero (`1`) = error.

14. QUICK REVISION NOTES
- `process` is global (also `node:process`) and controls the running Node instance.
- Key properties: `argv`, `env`, `cwd()`, `pid`, `uptime()`, `exit()`.
- Covered in full detail in `12-process-and-environment/`.

15. PRACTICE EXERCISES
1. Run this script from two different folders and compare `process.cwd()` vs `__dirname`.
2. Log `process.memoryUsage().heapUsed` before and after creating a large array.
*/
