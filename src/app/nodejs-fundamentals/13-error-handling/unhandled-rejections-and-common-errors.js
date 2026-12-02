// ============================================================
// 1. CONCEPT NAME: Unhandled Rejections & Common Node.js Errors
// ============================================================

/*
2. WHAT IS IT?
- **Unhandled Promise Rejection**: A Promise rejects and has NO `.catch()` or `try/catch`!
  In modern Node.js (v15+), an unhandled rejection **terminates the process**!
- **Uncaught Exception**: A synchronous error never caught by `try/catch`.
- **Common Node.js Error Codes**:
  - `ENOENT`: File or directory does not exist.
  - `EACCES` / `EPERM`: Permission denied.
  - `EADDRINUSE`: Port is already used by another running server.
  - `ECONNREFUSED`: Target server/DB refused connection (not running).
  - `ERR_HTTP_HEADERS_SENT`: Tried sending headers/body twice on one HTTP request.

3. WHY DO WE NEED IT?
Knowing these exact error codes cuts debugging time from 30 minutes to 5 seconds!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents silent crashes in production and gives you a clear shutdown hook to log fatal bugs.

5. SIMPLE REAL-LIFE ANALOGY
Error codes are like dashboard warning lights: `ENOENT` = "file missing",
`EADDRINUSE` = "parking spot already taken", `ECONNREFUSED` = "nobody answered the door".

6. BASIC SYNTAX
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
  // Log and exit cleanly in production!
});
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");

// Example 1 (Simple): Catching `ENOENT` and `EADDRINUSE`
async function demoCommonErrorCodes() {
  // 1. ENOENT
  try {
    await fsp.readFile(path.join(__dirname, "ghost.txt"), "utf8");
  } catch (err) {
    console.log("1. Missing file code:", err.code); // ENOENT
  }

  // 2. EADDRINUSE (two servers trying to listen on the exact same port!)
  const s1 = http.createServer();
  const s2 = http.createServer();

  await new Promise((resolve) => s1.listen(0, "127.0.0.1", resolve));
  const usedPort = s1.address().port;

  s2.on("error", (err) => {
    console.log("2. Duplicate port code:", err.code); // EADDRINUSE!
    s1.close();
  });
  s2.listen(usedPort, "127.0.0.1");
}

demoCommonErrorCodes();

// Example 2 (Real Node.js Usage): Global Safety Net Listener Pattern
process.on("unhandledRejection", (reason) => {
  console.error("Global safety log (unhandledRejection):", reason);
  // In production, exit cleanly (`process.exitCode = 1` / shutdown server) instead of swallowing!
});

/*
8. LINE-BY-LINE EXPLANATION
- Reading `"ghost.txt"` throws an error with `err.code === "ENOENT"`.
- Starting `s2` on the exact same `usedPort` as `s1` emits `"error"` with `err.code === "EADDRINUSE"`.
- `process.on("unhandledRejection", ...)` catches stray rejections for logging before exit.

9. EXPECTED OUTPUT
1. Missing file code: ENOENT
2. Duplicate port code: EADDRINUSE

10. HOW NODE.JS EXECUTES THIS
Node attaches standard POSIX `err.code` strings onto system/network Error objects.

11. COMMON MISTAKES
- Mistake: Catching `uncaughtException` and trying to keep the server running forever!
  When an `uncaughtException` occurs, app state may be corrupted—log it, close the
  server, and let your process manager restart cleanly!

12. WHEN TO USE IT IN REAL PROJECTS
Always handle errors locally with `try/catch` and `.catch()`; keep `unhandledRejection` /
`uncaughtException` only as last-resort crash loggers.

13. IMPORTANT INTERVIEW POINTS
1. What happens on an unhandled Promise rejection in Node 15+? Node crashes with a non-zero exit code!
2. Explain `ENOENT`, `EADDRINUSE`, `ECONNREFUSED`, and `ERR_HTTP_HEADERS_SENT`.

14. QUICK REVISION NOTES
- Always attach `.catch()` or `try/catch` to every Promise.
- `ENOENT` = missing path; `EADDRINUSE` = port taken; `ECONNREFUSED` = target down.
- Never ignore `uncaughtException` and keep running—log and restart cleanly.

15. PRACTICE EXERCISES
1. Write a helper mapping `ENOENT`, `EACCES`, and `EADDRINUSE` to user-friendly messages.
2. Check why `s2.on("error", ...)` is needed when testing `EADDRINUSE`.
*/
