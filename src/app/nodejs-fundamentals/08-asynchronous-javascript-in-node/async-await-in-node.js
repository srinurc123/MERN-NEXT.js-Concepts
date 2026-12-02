// ============================================================
// 1. CONCEPT NAME: `async` and `await` with Error Handling in Node.js
// ============================================================

/*
2. WHAT IS IT?
`async/await` is clean syntax over Promises:
- Putting `async` before a function makes it ALWAYS return a Promise.
- Inside an `async` function, `await promise` pauses THAT function until the
  Promise settles, and unwraps the resolved value—while `try/catch/finally`
  handles rejected Promises cleanly!

3. WHY DO WE NEED IT?
Makes multi-step `fs/promises` and timer logic read cleanly like synchronous code
without `.then()` nesting or `return` mistakes.

4. WHAT PROBLEM DOES IT SOLVE?
Simplifies sequential async flows, loops, and unified sync+async error handling.

5. SIMPLE REAL-LIFE ANALOGY
Instead of passing sticky-note instructions down a `.then()` chain, you follow a
straight numbered checklist where `await` pauses that single checklist until the
step completes.

6. BASIC SYNTAX
async function loadConfig(filePath) {
  try {
    const raw = await fsp.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed:", err.message);
    return {};
  }
}
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");

// Example 1 (Simple): `async` Function Always Returns a Promise
async function fetchGreeting(name) {
  await delay(10);
  return `Hello, ${name}!`;
}

fetchGreeting("Node Dev").then((msg) => console.log("1.", msg));

// Example 2 (Real Node.js Usage): Safe JSON File Read/Update with `try/catch/finally`
async function incrementVisitCounter(filePath) {
  try {
    let data = { visits: 0 };
    try {
      const raw = await fsp.readFile(filePath, "utf8");
      data = JSON.parse(raw);
    } catch (err) {
      if (err.code !== "ENOENT") throw err; // Ignore only "file doesn't exist yet"
    }

    data.visits += 1;
    await fsp.writeFile(filePath, JSON.stringify(data), "utf8");
    return data;
  } finally {
    // Runs whether succeeded or threw
    console.log("2. Completed counter operation");
  }
}

async function main() {
  const tmpFile = path.join(os.tmpdir(), `visits-${Date.now()}.json`);
  try {
    console.log("Run 1:", await incrementVisitCounter(tmpFile));
    console.log("Run 2:", await incrementVisitCounter(tmpFile));
  } finally {
    await fsp.rm(tmpFile, { force: true });
  }
}

main();

/*
8. LINE-BY-LINE EXPLANATION
- `fetchGreeting` awaits `delay(10)` without blocking the thread, and returns a Promise.
- `incrementVisitCounter` safely handles `ENOENT` on the first run, increments `visits`,
  writes JSON back, and returns `{ visits: 1 }`, then `{ visits: 2 }`.

9. EXPECTED OUTPUT
2. Completed counter operation
Run 1: { visits: 1 }
1. Hello, Node Dev!
2. Completed counter operation
Run 2: { visits: 2 }

10. HOW NODE.JS EXECUTES THIS
When `await` is reached, the `async` function suspends and the remainder of its
body is scheduled as a Microtask once the awaited Promise settles.

11. COMMON MISTAKES
- Mistake 1: Forgetting `await` -> `const data = fsp.readFile(...)` stores a `Promise { <pending> }`
  instead of file text!
- Mistake 2: Using `array.forEach(async (file) => await fsp.readFile(file))` -> `forEach`
  ignores Promises and finishes before any file is read! Use `for...of` or `Promise.all(arr.map(...))`.

12. WHEN TO USE IT IN REAL PROJECTS
Default choice for almost all async Node.js code (file operations, HTTP handlers, CLI scripts).

13. IMPORTANT INTERVIEW POINTS
1. Does `await` block the Node.js Event Loop? NO—it pauses only that `async` function;
   other requests and timers continue normally!
2. Difference between `return promise` and `return await promise` inside `try/catch`?
   `return await` catches rejections inside the local `catch`; bare `return` skips it!

14. QUICK REVISION NOTES
- `async` functions always return a Promise.
- Wrap `await` calls in `try/catch/finally` for clean error handling & cleanup.
- Never use `async` callbacks inside `.forEach()`—use `for...of` or `Promise.all`.

15. PRACTICE EXERCISES
1. Write an `async` function reading a nonexistent file and returning `null` on `ENOENT`.
2. Convert a 2-step `.then()` file copy into `async/await` with `try/catch`.
*/
