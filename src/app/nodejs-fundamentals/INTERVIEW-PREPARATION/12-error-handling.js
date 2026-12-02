// ============================================================
// NODE.JS INTERVIEW PREP: 12 - Error Handling
// ============================================================

/*
Q1. How do you handle errors across Sync code, Callbacks, Promises, and `async/await`?
- Difficulty: Easy / Medium
- What interviewer expects: `try/catch`, `(err, data)`, `.catch()`, and `try/catch` around `await` (plus `return await`).
- Short Interview Answer: "For synchronous code and `await`ed Promises, use `try/catch/finally` (and `return await` inside `try`). For classic callbacks, check `if (err) return cb(err)` first. For Promise chains, attach `.catch()` at the end. Never leave empty `catch` blocks."
*/

/*
Q2. What happens on an `unhandledRejection` or `uncaughtException` in Node.js?
- Difficulty: Medium
- What interviewer expects: Modern Node exits/crashes on unhandled rejections; log & restart cleanly rather than continuing blindly after `uncaughtException`.
- Short Interview Answer: "In modern Node.js, an unhandled Promise rejection terminates the process. We can listen to `process.on('unhandledRejection')` and `uncaughtException` to log diagnostics and shut down gracefully, rather than continuing with potentially corrupted state."
*/

/*
Q3. Name 4 common Node.js error codes and what they mean.
- Difficulty: Easy
- Short Interview Answer: "`ENOENT`: file or directory not found. `EADDRINUSE`: port is already occupied by another process. `ECONNREFUSED`: target service refused connection. `EACCES`: permission denied."
*/
