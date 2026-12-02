// ============================================================
// 1. CONCEPT NAME: Error-First Callbacks & Callback Hell in Node.js
// ============================================================

/*
2. WHAT IS IT?
In classic Node.js APIs, async functions accept a callback `(err, data) => ...`:
- **Error-First Convention**: The FIRST argument is ALWAYS `err` (or `null` if
  successful), and the SECOND is the `result`.
- **Callback Hell**: Deeply nested callbacks inside callbacks when multiple async
  steps depend on each other, creating a hard-to-read "pyramid of doom."

3. WHY DO WE NEED IT?
Knowing error-first callbacks lets you read older Node codebases and understand
why Promises and `async/await` exist.

4. WHAT PROBLEM DOES IT SOLVE?
Standardizes how async functions report both failures and results without `try/catch`
(since `try/catch` cannot catch errors inside async callbacks!).

5. SIMPLE REAL-LIFE ANALOGY
A courier handing you a slip: check the "Damage Reported" box (`if (err)`) FIRST;
only if it's blank (`null`), open the package (`data`).

6. BASIC SYNTAX
fs.readFile(path, "utf8", (err, data) => {
  if (err) return handleError(err); // ALWAYS `return` after handling error!
  process(data);
});
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Example 1 (Simple): Custom Error-First Callback Helper
function parsePortCallback(raw, cb) {
  setTimeout(() => {
    const num = Number(raw);
    if (!Number.isInteger(num) || num <= 0) {
      return cb(new Error(`Invalid port: ${raw}`), null);
    }
    cb(null, num);
  }, 5);
}

parsePortCallback("3000", (err, port) => {
  if (err) return console.log("Error:", err.message);
  console.log("1. Parsed port:", port);
});
parsePortCallback("abc", (err, port) => {
  if (err) return console.log("2. Caught error:", err.message);
  console.log("Port:", port);
});

// Example 2 (Real Node.js Usage): Callback Hell with `fs` (Write -> Read -> Stat -> Clean)
const tmpFile = path.join(os.tmpdir(), `cb-hell-${Date.now()}.txt`);
fs.writeFile(tmpFile, "Hello", "utf8", (err1) => {
  if (err1) return console.error(err1);
  fs.readFile(tmpFile, "utf8", (err2, text) => {
    if (err2) return console.error(err2);
    fs.stat(tmpFile, (err3, stats) => {
      if (err3) return console.error(err3);
      console.log(`3. Callback chain done: "${text}" (${stats.size} bytes)`);
      fs.unlink(tmpFile, () => {});
    });
  });
});

/*
8. LINE-BY-LINE EXPLANATION
- `parsePortCallback` passes `(new Error(...), null)` on invalid input and `(null, num)` on valid.
- Notice `return cb(...)` ensures execution stops immediately and doesn't call `cb` twice!
- Example 2 shows 4 nested levels (`writeFile -> readFile -> stat -> unlink`).

9. EXPECTED OUTPUT
1. Parsed port: 3000
2. Caught error: Invalid port: abc
3. Callback chain done: "Hello" (5 bytes)

10. HOW NODE.JS EXECUTES THIS
Each nested async call starts only inside the previous step's callback via Libuv.

11. COMMON MISTAKES
- Mistake 1: Writing `if (err) cb(err);` WITHOUT `return` -> invokes `cb` TWICE!
- Mistake 2: Wrapping `fs.readFile` in `try { fs.readFile(...); } catch (e) {}`—
  sync `try/catch` NEVER catches errors inside async callbacks!

12. WHEN TO USE IT IN REAL PROJECTS
Convert legacy callback functions with `util.promisify()` or use `fs/promises` + `async/await` instead!

13. IMPORTANT INTERVIEW POINTS
1. What is Node's Error-First Callback convention? First param `err` (`null` on success),
   second param `result`.
2. Why does `if (err) return callback(err);` need `return`? Prevents running the success
   branch afterward and calling the callback twice.

14. QUICK REVISION NOTES
- Error-first pattern: `(err, data) => { if (err) return ...; }`.
- Never wrap callback-style async calls in sync `try/catch`.
- Flatten callback hell using Promises or `async/await`.

15. PRACTICE EXERCISES
1. Write a `divideAsync(a, b, cb)` using error-first convention when `b === 0`.
2. Convert `parsePortCallback` to Promises using `util.promisify`.
*/
