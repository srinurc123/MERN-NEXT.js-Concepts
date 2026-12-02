// ============================================================
// NODE.JS INTERVIEW PREP: 11 - Process and Environment
// ============================================================

/*
Q1. What is the difference between `process.env` and `process.argv`?
- Difficulty: Easy
- What interviewer expects: Key-value environment config strings vs array of CLI arguments.
- Short Interview Answer: "`process.env` is an object of environment variables (all strings, like `PORT` or `NODE_ENV`), whereas `process.argv` is an array of command-line arguments passed when launching `node`—where `process.argv.slice(2)` gives the user-supplied arguments."
*/
console.log("Q1 -> argv.slice(2):", process.argv.slice(2), "| env.NODE_ENV:", process.env.NODE_ENV);

/*
Q2. What is the difference between `process.cwd()` and `__dirname`?
- Difficulty: Easy / Medium
- What interviewer expects: Launch directory vs script's own directory.
- Short Interview Answer: "`process.cwd()` returns the terminal folder from which the `node` command was executed, while `__dirname` (in CommonJS) is always the folder containing the current `.js` file itself."
*/

/*
Q3. What is Graceful Shutdown and how do `SIGINT` and `SIGTERM` work?
- Difficulty: Medium
- What interviewer expects: Stopping new connections with `server.close()`, letting active requests finish, closing resources before exit.
- Short Interview Answer: "`SIGINT` is sent by `Ctrl+C`, and `SIGTERM` is sent by Docker, Kubernetes, or process managers when stopping a server. Graceful shutdown listens for both signals on `process`, calls `server.close()` to stop accepting new requests while finishing active ones, cleans up open streams/timers, and then exits cleanly."
*/
