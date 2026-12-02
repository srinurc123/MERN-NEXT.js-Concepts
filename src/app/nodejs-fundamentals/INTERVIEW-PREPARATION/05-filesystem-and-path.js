// ============================================================
// NODE.JS INTERVIEW PREP: 05 - Filesystem & Path
// ============================================================

/*
Q1. What is the difference between `fs` synchronous and asynchronous methods?
- Difficulty: Easy
- What interviewer expects: Blocking main thread vs Libuv non-blocking + when `*Sync` is okay.
- Short Interview Answer: "Synchronous methods like `fs.readFileSync` block the Event Loop until the OS finishes reading, stalling all other requests. Asynchronous methods (`fs/promises` or callbacks) offload I/O to Libuv so the server stays responsive. We only use `*Sync` during initial app startup or simple CLI scripts."
*/

/*
Q2. What is the difference between `path.join()` and `path.resolve()`?
- Difficulty: Medium
- What interviewer expects: Relative concatenation vs absolute resolution resetting on `/`.
- Common Mistake: Passing a path starting with `"/"` to `path.resolve(__dirname, "/file")`—it drops `__dirname`!
- Short Interview Answer: "`path.join()` joins path segments using the OS separator and normalizes `..`, keeping the result relative if inputs are relative. `path.resolve()` resolves right-to-left into an absolute path using `process.cwd()`—and any segment starting with `/` resets the path back to root."
*/
const path = require("node:path");
console.log("Q2 join:", path.join("/a", "/b"), "| resolve:", path.resolve("/a", "/b"));

/*
Q3. How do you safely read a file that might not exist, or create nested folders without failing?
- Difficulty: Easy / Medium
- What interviewer expects: Catch `err.code === "ENOENT"` (avoid `existsSync` race condition) + `mkdir(..., { recursive: true })`.
- Short Interview Answer: "Instead of calling `existsSync` first, I read inside `try/catch` and check `if (err.code === 'ENOENT')` to return a fallback. For creating directories safely even if parents are missing or already exist, I pass `{ recursive: true }` to `fs.promises.mkdir()`."
*/

/*
Q4. Difference between `writeFile` and `appendFile`, and `unlink` vs `rm`?
- Difficulty: Easy
- What interviewer expects: Overwrites vs adds to end; file-only delete vs file/recursive folder delete with `force`.
- Short Interview Answer: "`writeFile` creates or completely overwrites a file, whereas `appendFile` adds new data to the end. `unlink` deletes a single file (and fails if missing), while `fs.promises.rm(target, { recursive: true, force: true })` deletes files or folders cleanly and ignores missing paths with `force: true`."
*/
