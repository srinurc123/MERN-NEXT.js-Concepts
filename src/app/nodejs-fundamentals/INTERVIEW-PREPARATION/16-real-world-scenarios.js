// ============================================================
// NODE.JS INTERVIEW PREP: 16 - Real-World Node.js Scenarios
// ============================================================

/*
Scenario 1: Your Node.js API becomes completely unresponsive for 5 seconds
whenever one user hits `/export-report`. Other routes like `/health` also stall!
- Difficulty: Medium
- What interviewer expects: Event Loop blocked by sync work (`readFileSync`, big loop, or huge `JSON.stringify`) + fix with Streams / async I/O.
- Short Interview Answer: "Because Node runs JS on one thread, `/export-report` is likely blocking the Event Loop with a `*Sync` file call, massive synchronous loop, or giant in-memory `JSON.stringify`. I would profile/measure Event Loop lag, switch to `fs.createReadStream` / `pipeline()` or `fs/promises`, and chunk any CPU work."
*/

/*
Scenario 2: Your Node server crashes with "JavaScript heap out of memory" when
users download 800MB log exports!
- Difficulty: Medium
- What interviewer expects: Replacing `fs.readFile` (buffers 800MB in RAM) with `fs.createReadStream(file).pipe(res)` / `pipeline(stream, res)`.
- Short Interview Answer: "`fs.readFile` loads the entire 800MB file into a Buffer in RAM per user. Replacing it with `pipeline(fs.createReadStream(file), res)` streams the file in ~64KB chunks and handles backpressure automatically, keeping RAM flat."
*/

/*
Scenario 3: You get `Error: listen EADDRINUSE: address already in use :::3000`
or `ERR_HTTP_HEADERS_SENT` in logs. What caused each and how do you fix them?
- Difficulty: Easy / Medium
- Short Interview Answer: "`EADDRINUSE` means another process is already listening on port 3000—stop the old process or configure `PORT` via `process.env`. `ERR_HTTP_HEADERS_SENT` means a handler sent headers/ended twice—usually solved by adding `return` before early `res.end()` error responses."
*/

/*
Scenario 4: During zero-downtime deployment, active API requests drop halfway
when the container stops!
- Difficulty: Medium
- What interviewer expects: Handling `SIGTERM` with `server.close(...)` graceful shutdown.
- Short Interview Answer: "The platform sends `SIGTERM` to stop the container. Without a handler, Node exits immediately and drops in-flight requests. Listening for `process.on('SIGTERM', ...)` and calling `server.close()` stops new connections while letting active requests finish before exiting."
*/

/*
Scenario 5: `console.log(process.env.FEATURE_ENABLED)` prints `"false"`, yet
`if (process.env.FEATURE_ENABLED)` still enters the `if` branch! Why?
- Difficulty: Easy
- Short Interview Answer: "All values in `process.env` are strings, and the non-empty string `'false'` is truthy in JavaScript! We must compare explicitly: `process.env.FEATURE_ENABLED === 'true'`."
*/

console.log("Scenario 5 check -> Boolean('false'):", Boolean("false"), "| === 'true':", "false" === "true");

/*
Scenario 6: A user uploads/requests `/files?name=../../.env` on your static file route! How do you prevent Path Traversal?
- Difficulty: Medium
- Short Interview Answer: "Resolve the path against your safe `PUBLIC_DIR` using `path.resolve(PUBLIC_DIR, filename)` and verify `resolved.startsWith(PUBLIC_DIR + path.sep)` (rejecting `403` otherwise) so `../` cannot escape outside the intended directory."
*/

/*
Scenario 7: Your Node service's RAM climbs steadily over 24 hours until crashing, or `Promise.all` over 5,000 files throws `EMFILE`!
- Difficulty: Medium
- Short Interview Answer: "For creeping RAM, inspect `process.memoryUsage().heapUsed` and capture two Chrome `--inspect` heap snapshots to find unbounded in-memory caches, unremoved listeners, or uncleaned `setInterval`s. For `EMFILE` (too many open file descriptors), process files in bounded concurrency batches (e.g., 20 at a time) instead of 5,000 in one `Promise.all`."
*/
