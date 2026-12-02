// ============================================================
// 1. CONCEPT NAME: Reusable EventEmitter Logger & File Stream Module
// ============================================================

/*
2. WHAT IS IT?
Combining `EventEmitter` + `fs.createWriteStream` + `path` into a clean,
reusable Logger class that logs to console AND appends to a log file asynchronously.

3. WHY DO WE NEED IT?
Real apps need structured logs (`INFO`, `WARN`, `ERROR`) written safely without
blocking the main thread with `appendFileSync`.

4. WHAT PROBLEM DOES IT SOLVE?
Decouples log generation from log destinations (console, file, alerts).

5. SIMPLE REAL-LIFE ANALOGY
A flight recorder (`AppLogger`): components report events (`logger.info(...)`),
and listeners both display them on screen and stream them to disk.

6. BASIC SYNTAX
const logger = new AppLogger(logFilePath);
logger.info("Server started");
logger.error("Failed to parse input");
await logger.close();
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("node:events");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

class AppLogger extends EventEmitter {
  constructor(logFilePath) {
    super();
    this.stream = fs.createWriteStream(logFilePath, { flags: "a", encoding: "utf8" });
  }

  log(level, message) {
    const entry = `[${new Date().toISOString()}] [${level}] ${message}`;
    this.stream.write(entry + "\n");
    this.emit("logged", { level, message, entry });
  }

  info(msg) { this.log("INFO", msg); }
  error(msg) { this.log("ERROR", msg); }

  close() {
    return new Promise((resolve) => this.stream.end(resolve));
  }
}

async function runLoggerDemo() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-logger-"));
  const logFile = path.join(dir, "app.log");

  const logger = new AppLogger(logFile);
  logger.on("logged", ({ level, message }) => {
    console.log(`Console mirror -> [${level}] ${message}`);
  });

  logger.info("Application booted");
  logger.error("Sample recoverable error");
  await logger.close(); // Flush write stream before reading/cleaning up

  const saved = await fsp.readFile(logFile, "utf8");
  console.log("Log file lines:", saved.trim().split("\n").length);

  await fsp.rm(dir, { recursive: true, force: true });
}

runLoggerDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `fs.createWriteStream(logFilePath, { flags: "a" })` opens an appendable Writable stream.
- `logger.log` writes the formatted line to disk and emits `"logged"` for subscribers.
- `await logger.close()` waits for `stream.end()` so all bytes flush safely.

9. EXPECTED OUTPUT
Console mirror -> [INFO] Application booted
Console mirror -> [ERROR] Sample recoverable error
Log file lines: 2

10. HOW NODE.JS EXECUTES THIS
Writes buffer cleanly in the stream without blocking V8, while `EventEmitter` notifies
listeners synchronously.

11. COMMON MISTAKES
- Mistake: Opening a new `createWriteStream` on every single log call (leaks file
  descriptors!)—open ONE stream and reuse it until shutdown!

12. WHEN TO USE IT IN REAL PROJECTS
Reusable logging utility for HTTP servers, background workers, and CLI tools.

13. IMPORTANT INTERVIEW POINTS
1. Why is `{ flags: "a" }` important in `createWriteStream`? Opens the file in
   **append** mode instead of overwriting existing logs!
2. Why call `stream.end()` during shutdown? Flushes remaining buffered log lines to disk.

14. QUICK REVISION NOTES
- Combine `EventEmitter` + `createWriteStream({ flags: "a" })` for clean logging.
- Reuse one stream instance; close it cleanly on shutdown.

15. PRACTICE EXERCISES
1. Add a `logger.warn(msg)` method and attach a separate listener only for `"ERROR"` logs.
2. Export `AppLogger` via `module.exports = AppLogger` to reuse across files.
*/
