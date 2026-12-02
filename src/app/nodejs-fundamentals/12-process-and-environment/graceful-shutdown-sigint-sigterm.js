// ============================================================
// 1. CONCEPT NAME: Graceful Shutdown (`SIGINT` & `SIGTERM` Basics)
// ============================================================

/*
2. WHAT IS IT?
When you stop a Node server with `Ctrl+C` (`SIGINT`) or when Docker/Kubernetes/
cloud platforms stop your container for a new deployment (`SIGTERM`), OS sends a
termination signal.
**Graceful Shutdown** catches those signals so your app stops accepting new
requests, finishes in-flight requests, closes files/timers, and exits cleanly (`0`).

3. WHY DO WE NEED IT?
Killing a server abruptly drops active users' HTTP requests mid-response and can
corrupt half-written files or leave database connections hanging!

4. WHAT PROBLEM DOES IT SOLVE?
Zero-downtime deployments and clean resource release on shutdown.

5. SIMPLE REAL-LIFE ANALOGY
Closing a shop at 9 PM: lock the front door so NO new customers enter (`server.close()`),
let customers already inside finish checking out, turn off the lights, then lock up (`process.exit(0)`).

6. BASIC SYNTAX
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
function shutdown(signal) {
  console.log(`Received ${signal}, closing server...`);
  server.close(() => process.exit(0));
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const http = require("node:http");

// Example 1 & 2: HTTP Server with Reusable Graceful Shutdown Handler
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("OK");
});

let isShuttingDown = false;
function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`1. Received ${signal}. Stopping new connections...`);

  // Stop accepting new connections; finish active requests first
  server.close((err) => {
    if (err) {
      console.error("Error during close:", err);
      process.exitCode = 1;
      return;
    }
    console.log("2. All connections closed cleanly. Ready to exit.");
    // In a real long-running server: process.exit(0);
  });
}

// Register OS signal handlers (standard in every production Node service)
process.on("SIGINT", () => gracefulShutdown("SIGINT"));   // Ctrl+C in terminal
process.on("SIGTERM", () => gracefulShutdown("SIGTERM")); // Cloud/Docker stop signal

// Self-test simulation (triggers gracefulShutdown cleanly so script finishes)
server.listen(0, "127.0.0.1", () => {
  console.log("Server running on port", server.address().port);
  // Simulate receiving SIGTERM during deployment:
  gracefulShutdown("SIGTERM");
});

/*
8. LINE-BY-LINE EXPLANATION
- `isShuttingDown` prevents double-running shutdown if someone presses `Ctrl+C` twice.
- `server.close(cb)` stops accepting NEW requests while letting in-flight ones finish.
- `process.on("SIGINT", ...)` handles `Ctrl+C`; `SIGTERM` handles cloud/Docker stops.

9. EXPECTED OUTPUT
Server running on port <port>
1. Received SIGTERM. Stopping new connections...
2. All connections closed cleanly. Ready to exit.

10. HOW NODE.JS EXECUTES THIS
`process` is an `EventEmitter`. When the OS delivers `SIGINT` or `SIGTERM`, Node
emits that event on `process` instead of killing the app instantly.

11. COMMON MISTAKES
- Mistake 1: Calling `process.exit(0)` immediately inside `process.on("SIGTERM")`
  WITHOUT `server.close(...)`—cuts off active HTTP responses mid-flight!
- Mistake 2: Forgetting a safety timeout (`setTimeout(() => process.exit(1), 10000).unref()`)
  if a keep-alive client refuses to close!

12. WHEN TO USE IT IN REAL PROJECTS
In every production HTTP server, worker script, or long-running Node service.

13. IMPORTANT INTERVIEW POINTS
1. `SIGINT` vs `SIGTERM`: `SIGINT` = Interrupt from keyboard (`Ctrl+C`);
   `SIGTERM` = polite Terminate request from OS / Docker / Kubernetes / PM2.
2. What does `server.close()` do? Stops new connections and invokes its callback
   only after existing connections finish.

14. QUICK REVISION NOTES
- Listen to `SIGINT` and `SIGTERM` on `process`.
- Call `server.close(() => ...)` to finish active requests before exiting.
- Guard with an `isShuttingDown` boolean flag.

15. PRACTICE EXERCISES
1. Add a 5-second force-exit fallback timer using `setTimeout(...).unref()` inside `gracefulShutdown`.
2. Run a listening server locally and press `Ctrl+C` to watch `SIGINT` trigger!
*/
