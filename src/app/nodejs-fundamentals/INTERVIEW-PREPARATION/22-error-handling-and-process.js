/**
 * File: 22-error-handling-and-process.js
 * Install: npm install pino pino-pretty
 * Topics Covered: uncaughtException, unhandledRejection, Graceful Shutdown (SIGTERM/SIGINT), process Object, Exit Codes, Pino/Winston Logging
 * Node.js Version: Node.js 18+ (Note: Windows emulates SIGINT well; Kubernetes/Linux containers send SIGTERM!)
 *
 * Questions in this file:
 * (43) uncaughtException, unhandledRejection and graceful shutdown (SIGTERM, SIGINT)
 * (44) The process object, exit codes, and logging with pino or winston
 */

"use strict";

const http = require("node:http");

// ============================================================================
// QUESTION 43: uncaughtException, unhandledRejection and graceful shutdown (SIGTERM, SIGINT) (Medium)
// ============================================================================

/*
1. Question title + difficulty
   uncaughtException, unhandledRejection and graceful shutdown (SIGTERM, SIGINT) (Medium)

2. Why interviewers ask this
   When Kubernetes/Docker deploys a new version or autosacles down, it sends `SIGTERM`. Without
   graceful shutdown, in-flight checkout requests get dropped mid-SQL-transaction (`502 Bad Gateway`),
   and trying to ignore `uncaughtException` leaves corrupted heap state running!

3. What problem it solves
   Logs fatal crashes safely, stops accepting new connections on deploy/shutdown, finishes
   in-flight HTTP requests, closes DB/Redis connections cleanly, and exits with proper exit codes.

4. Explanation in simple English
   - **`uncaughtException`**: Fired when a synchronous throw bubbles all the way out with no `try/catch`.
     CRITICAL RULE: **DO NOT resume normal execution!** V8/module state may be half-corrupted. Log
     synchronously, flush metrics, close cleanly with a hard timeout, and exit `1` so PM2/K8s
     restarts a fresh process! (`uncaughtExceptionMonitor` runs before crashing without suppressing it).
   - **`unhandledRejection`**: Fired when a Promise rejects without `.catch()`. In Node 15+, this
     crashes the process cleanly (matching `uncaughtException`).
   - **Graceful Shutdown (`SIGTERM`, `SIGINT`)**:
     1. Mark readiness probe (`/readyz`) as `503` so Load Balancer stops sending new requests.
     2. Call `server.close(...)`: stops accepting NEW TCP connections while letting active requests finish!
     3. Wait for `server.close` callback -> close DB pool + Redis cleanly -> `process.exit(0)`.
     4. Start a safety force-kill timer (`setTimeout(..., 10_000).unref()`) so stuck keep-alive sockets
        never stall shutdown past Kubernetes' 30s SIGKILL deadline!

5. Code: Production Graceful Shutdown Coordinator + Safety Watchdog
*/

function createGracefulShutdownManager({ server, closeDatabase, logger = console, timeoutMs = 5000 }) {
  let shuttingDown = false;

  async function shutdown(signal, exitCode = 0) {
    if (shuttingDown) return; // Deduplicate repeated Ctrl+C / SIGTERM!
    shuttingDown = true;
    logger.log(`[shutdown] Signal ${signal} received; draining HTTP connections...`);

    // Force-exit watchdog (.unref() ensures this timer alone doesn't keep Node alive if cleanup finishes fast!)
    const forceTimer = setTimeout(() => {
      logger.error("[shutdown] Timed out draining connections; forcing exit");
      process.exit(1);
    }, timeoutMs);
    forceTimer.unref();

    try {
      // Stop accepting new connections and wait for active requests to finish
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await closeDatabase();
      clearTimeout(forceTimer);
      logger.log(`[shutdown] Clean exit (${exitCode})`);
      return { exitCode, clean: true };
    } catch (err) {
      clearTimeout(forceTimer);
      logger.error("[shutdown] Error during cleanup:", err);
      return { exitCode: 1, clean: false };
    }
  }

  return {
    shutdown,
    isShuttingDown: () => shuttingDown,
    installProcessHandlers() {
      process.once("SIGTERM", () => void shutdown("SIGTERM", 0));
      process.once("SIGINT", () => void shutdown("SIGINT", 0));
      // WRONG WAY: `process.on('uncaughtException', () => {})` -> silently hides corrupted state!
      // RIGHT WAY: Log & exit(1) via shutdown manager
      process.once("uncaughtException", (err) => {
        logger.error("FATAL uncaughtException:", err);
        void shutdown("uncaughtException", 1);
      });
      process.once("unhandledRejection", (reason) => {
        logger.error("FATAL unhandledRejection:", reason);
        void shutdown("unhandledRejection", 1);
      });
    },
  };
}

/*
6. How it works internally / flow
   OS sends `SIGTERM` -> Node receives signal via libuv signal watcher -> triggers `process.once('SIGTERM')`
   -> `server.close()` stops TCP `accept()` while HTTP/1.1 keep-alive idle sockets close automatically
   (Node 18.2+ `server.closeIdleConnections()`) -> DB pools drain -> `process.exit(0)`.

7. Expected output
   Starts a tiny `node:http` server, simulates a `SIGTERM` shutdown via `shutdownManager.shutdown`,
   confirms HTTP closes and DB pool disconnects cleanly without triggering the force-kill timer.

8. Edge cases and gotchas
   - Calling `process.exit(0)` immediately inside `SIGINT` **kills active HTTP uploads/writes mid-byte**
     and truncates buffered `console.log`/file writes! Always drain first or prefer setting `process.exitCode`.
   - In Docker, running `CMD ["npm", "start"]` can trap `SIGTERM` inside `npm` without forwarding it
     to `node`! Always run Node directly: `CMD ["node", "server.js"]`.
   - HTTP/1.1 keep-alive connections can hold `server.close()` open—in Node 18.2+, `server.closeIdleConnections()`
     closes idle keep-alive sockets immediately while preserving active in-flight requests!

9. Performance and security notes
   - Use `.unref()` on shutdown watchdog timers so clean shutdown exits immediately in 5ms instead
     of waiting 10 seconds for the timer!

10. Common follow-up questions
    Q1: Difference between `process.on('uncaughtException')` and `process.on('uncaughtExceptionMonitor')`?
    A1: `uncaughtException` suppresses Node's default crash (requiring you to exit manually), whereas
        `uncaughtExceptionMonitor` lets you log/alert WITHOUT altering Node's default crash behavior!
    Q2: Why shouldn't you use `npm start` as your Docker `CMD` entrypoint?
    A2: `npm` swallows or mishandles `SIGTERM` signals cleanly forwarding to `node`, causing 30s
        hangs and ungraceful `SIGKILL` container terminations!

11. Mistakes to avoid
    - Swallowing `uncaughtException` and letting the broken server continue running.
    - Calling `process.exit()` before flushing logs or closing DB pools.

12. One-line answer
    Never swallow `uncaughtException` or `unhandledRejection`—log and exit(1); on `SIGTERM`/`SIGINT`,
    drain `server.close()` and DB connections cleanly under a `.unref()` safety timeout.
*/


// ============================================================================
// QUESTION 44: The process object, exit codes, and logging with pino or winston (Easy)
// ============================================================================

/*
1. Question title + difficulty
   The process object, exit codes, and logging with pino or winston (Easy)

2. Why interviewers ask this
   `console.log('User logged in: ' + id)` in production creates unsearchable text, leaks PII, and
   blocks stdout synchronously when piped! Structured JSON logging + proper exit codes are mandatory
   in real backends.

3. What problem it solves
   Inspects runtime process state (`argv`, `env`, `memoryUsage`, `uptime`), reports meaningful OS exit
   codes to CI/Docker/systemd, and produces fast, redactable structured JSON logs.

4. Explanation in simple English
   - Key `process` properties:
     - `process.env`, `process.argv`, `process.pid`, `process.uptime()`, `process.cwd()`.
     - `process.memoryUsage()`: `{ rss, heapTotal, heapUsed, external }`.
     - `process.exitCode = 1` (preferred over immediate `process.exit(1)` so stdout flushes!).
   - Common Exit Codes:
     - `0`: Success.
     - `1`: Uncaught fatal exception / generic failure.
     - `130`: Terminated by Ctrl+C (`128 + SIGINT(2)`).
     - `137`: Killed by `SIGKILL` / OOM Killer (`128 + 9`).
     - `143`: Terminated by `SIGTERM` (`128 + 15`).
   - Structured Logging (`Pino` vs `Winston`):
     - Log **JSON** lines (`{ level, time, reqId, msg, err }`) so Datadog/ELK/CloudWatch parse them!
     - **Pino** is significantly faster than Winston (minimal serialization overhead, async worker-thread
       transports, built-in `redact` paths like `req.headers.authorization` and `password`).
     - **Winston** offers flexible built-in multi-transports (console, file rotation, HTTP).

5. Code: Process Diagnostics + Structured JSON Logger with Field Redaction (Pino Style)
*/

/*
// Production Pino setup (`npm install pino`):
// const pino = require("pino");
// const logger = pino({
//   level: process.env.LOG_LEVEL || "info",
//   redact: ["req.headers.authorization", "req.headers.cookie", "*.password", "*.token"],
// });
// logger.info({ orderId: 99, amount: 49.99 }, "Order charged");
*/

const REDACTED_KEYS = new Set(["password", "token", "authorization", "cookie", "secret"]);

function createStructuredJsonLogger(serviceName, minLevel = "info") {
  const levels = { debug: 20, info: 30, warn: 40, error: 50 };
  const threshold = levels[minLevel] ?? 30;

  function redact(obj) {
    if (!obj || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return obj.map(redact);
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      out[k] = REDACTED_KEYS.has(k.toLowerCase()) ? "[REDACTED]" : redact(v);
    }
    return out;
  }

  function log(level, meta, msg) {
    if ((levels[level] ?? 30) < threshold) return null;
    const entry = {
      level,
      time: new Date().toISOString(),
      service: serviceName,
      pid: process.pid,
      msg,
      ...redact(meta),
    };
    return JSON.stringify(entry);
  }

  return {
    debug: (meta, msg) => log("debug", meta, msg),
    info: (meta, msg) => log("info", meta, msg),
    error: (meta, msg) => log("error", meta, msg),
  };
}

function getProcessHealthMetrics() {
  const mem = process.memoryUsage();
  return {
    pid: process.pid,
    nodeVersion: process.version,
    uptimeSec: Number(process.uptime().toFixed(3)),
    rssMB: Number((mem.rss / 1024 / 1024).toFixed(2)),
    heapUsedMB: Number((mem.heapUsed / 1024 / 1024).toFixed(2)),
    argvCount: process.argv.length,
  };
}

/*
6. How it works internally / flow
   `process` is an `EventEmitter` instance wired to Node's C++ `ProcessWrap` and V8 heap statistics.
   Structured JSON loggers serialize context once per event and stream newline-delimited JSON (NDJSON)
   to `stdout`/`stderr` (offloading formatting/HTTP shipping to worker threads in Pino!).

7. Expected output
   Demonstrates graceful HTTP + DB shutdown execution, prints live `process.memoryUsage()` MB stats,
   and outputs NDJSON logs showing automatic redaction of `password` and `authorization` fields.

8. Edge cases and gotchas
   - Using `console.log()` for high-QPS traffic can block or drop lines when stdout is a slow pipe;
     never pretty-print logs (`pino-pretty`) in production—ship raw JSON and let log viewers format!
   - Setting `process.exit(1)` immediately truncates async `fs` streams or Pino worker-thread log
     buffers; prefer `process.exitCode = 1` + flush!

9. Performance and security notes
   - ALWAYS configure `redact` paths on request/error loggers so an HTTP dump on 500 never writes
     JWTs, session cookies, or user passwords into CloudWatch/Datadog!

10. Common follow-up questions
    Q1: What is the difference between `rss` and `heapUsed` in `process.memoryUsage()`?
    A1: `heapUsed` is JS objects inside V8; `rss` (Resident Set Size) is total OS RAM held by the
        process (V8 heap + code + stack + C++ Buffers/external allocations).
    Q2: Why set `process.exitCode = 1` instead of calling `process.exit(1)` directly?
    A2: `process.exitCode = 1` lets the event loop finish natural cleanup and flush stdout/files
        before exiting with status `1`.

11. Mistakes to avoid
    - Using unstructured `console.log("Error:", err)` in production services.
    - Logging raw `req.headers` or `req.body` without redacting tokens and passwords.

12. One-line answer
    Use `process` metrics and exit codes (`0` success, `1` error, `137`/`143` kills) to report app
    health, and emit redacted structured JSON logs via fast loggers like Pino instead of `console.log`.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q43: Graceful Shutdown Simulation ===");
  let dbClosed = false;
  const server = http.createServer((_req, res) => res.end("ok"));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));

  const manager = createGracefulShutdownManager({
    server,
    closeDatabase: async () => {
      dbClosed = true;
    },
    timeoutMs: 2000,
  });
  const shutdownResult = await manager.shutdown("SIGTERM", 0);
  console.log("Shutdown summary:", { ...shutdownResult, dbClosed, flagSet: manager.isShuttingDown() });

  console.log("\n=== Q44: Process Metrics & Redacted Structured Logger ===");
  console.log("Process snapshot:", getProcessHealthMetrics());
  const logger = createStructuredJsonLogger("billing-api", "info");
  console.log("Debug skipped (below info):", logger.debug({ x: 1 }, "Debug check"));
  console.log(
    "Info redacted JSON log:",
    logger.info({ userId: 42, password: "SuperSecret!", headers: { authorization: "Bearer xyz" } }, "Auth attempt")
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
