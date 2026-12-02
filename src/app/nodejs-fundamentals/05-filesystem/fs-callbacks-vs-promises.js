// ============================================================
// 1. CONCEPT NAME: Callback `fs` vs `fs/promises` (`async/await`)
// ============================================================

/*
2. WHAT IS IT?
Comparing Node's older error-first callback filesystem API (`require("node:fs")`)
with the modern Promise-based API (`require("node:fs/promises")`).

3. WHY DO WE NEED IT?
Older tutorials and legacy Node code use callbacks; modern codebases use
`fs/promises` with `async/await`. You need to read both comfortably and know why
`fs/promises` is preferred today.

4. WHAT PROBLEM DOES IT SOLVE?
Replaces deeply nested callback pyramids and repeated `if (err) return cb(err)`
boilerplate with clean `try/catch` and `Promise.all()`.

5. SIMPLE REAL-LIFE ANALOGY
Writing 3 nested "if step 1 succeeds -> call step 2 -> if step 2 succeeds -> call
step 3" sticky notes vs a clean numbered checklist (`await step1; await step2;`).

6. BASIC SYNTAX
// Callback style:
fs.readFile(path, "utf8", (err, data) => { if (err) ... });

// Modern fs/promises style:
const data = await fsp.readFile(path, "utf8");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const tmpFile = path.join(os.tmpdir(), `cb-vs-prom-${Date.now()}.txt`);

// Example 1 (Callback Style): Write -> Read -> Delete (Nested!)
fs.writeFile(tmpFile, "Callback flow", "utf8", (writeErr) => {
  if (writeErr) return console.error(writeErr);
  fs.readFile(tmpFile, "utf8", (readErr, text) => {
    if (readErr) return console.error(readErr);
    console.log("1. Callback style read:", text);
    fs.unlink(tmpFile, () => {});
  });
});

// Example 2 (Modern fs/promises Style): Flat, Readable, Easy Error Handling!
async function modernPromiseFlow() {
  const file2 = path.join(os.tmpdir(), `prom-flow-${Date.now()}.txt`);
  try {
    await fsp.writeFile(file2, "Promise flow", "utf8");
    const text = await fsp.readFile(file2, "utf8");
    console.log("2. fs/promises style read:", text);
  } catch (err) {
    console.error("File error:", err.message);
  } finally {
    await fsp.rm(file2, { force: true });
  }
}

modernPromiseFlow();

/*
8. LINE-BY-LINE EXPLANATION
- Example 1 nests 3 callbacks (`writeFile` -> `readFile` -> `unlink`), each needing
  its own `if (err)` check.
- Example 2 does the exact same workflow flatly with `await` and ONE `try/catch/finally`!

9. EXPECTED OUTPUT
// Note: Since both operations run concurrently on Libuv's thread pool, line 1 or line 2 can finish first:
1. Callback style read: Callback flow
2. fs/promises style read: Promise flow

10. HOW NODE.JS EXECUTES THIS
Both run non-blockingly via Libuv; `fs/promises` simply wraps the completion in
Promises instead of invoking nested callbacks.

11. COMMON MISTAKES
- Mistake: Trying to `await fs.readFile(...)` from `"node:fs"` instead of `"node:fs/promises"`
  (or `fs.promises.readFile`)—`fs.readFile` throws `TypeError: The "cb" argument must be of type function`!

12. WHEN TO USE IT IN REAL PROJECTS
Always use `node:fs/promises` (or `fs.promises`) for new Node.js code—except
when streaming (`fs.createReadStream` lives on `node:fs`).

13. IMPORTANT INTERVIEW POINTS
1. Why is `fs/promises` preferred over callback `fs`? Eliminates callback hell,
   supports `try/catch/finally` error handling, and works with `Promise.all` for
   reading multiple files in parallel.
2. What happens if you `await fs.readFile("x.txt", "utf8")` (from `node:fs`)?
   Throws `TypeError: The "cb" argument must be of type function`!

14. QUICK REVISION NOTES
- Use `require("node:fs/promises")` (or `fs.promises`) for `async/await` file tasks.
- Use `require("node:fs")` only for streams (`createReadStream`) or rare startup `*Sync`.
- Never mix `await` with callback-style `fs.readFile`.

15. PRACTICE EXERCISES
1. Convert a nested callback `mkdir` + `writeFile` + `readFile` chain into `fs/promises`.
2. Read two files in parallel using `Promise.all([fsp.readFile(...), fsp.readFile(...)])`.
*/
