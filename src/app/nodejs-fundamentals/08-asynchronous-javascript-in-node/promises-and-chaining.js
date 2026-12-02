// ============================================================
// 1. CONCEPT NAME: Promises, Chaining (`then`, `catch`, `finally`) in Node.js
// ============================================================

/*
2. WHAT IS IT?
A Promise represents the future result of an async operation (`pending` ->
`fulfilled` or `rejected`).
- `.then(fn)`: Runs when fulfilled; returning a value/Promise chains to the next `.then()`.
- `.catch(fn)`: Catches ANY rejection from anywhere above in the chain.
- `.finally(fn)`: Always runs at the end (success OR failure) for cleanup.

3. WHY DO WE NEED IT?
Flattens deeply nested callback hell into a readable top-to-bottom chain with
one shared `.catch()` error handler.

4. WHAT PROBLEM DOES IT SOLVE?
Eliminates repeated `if (err)` checks at every callback nesting level.

5. SIMPLE REAL-LIFE ANALOGY
An order tracker: `.then(cook)` -> `.then(pack)` -> `.then(deliver)` ->
`.catch(refundIfAnyStepFailed)` -> `.finally(closeTicket)`.

6. BASIC SYNTAX
fsp.readFile(path, "utf8")
  .then((text) => JSON.parse(text))
  .then((obj) => console.log(obj))
  .catch((err) => console.error(err.message))
  .finally(() => console.log("Done"));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

// Example 1 (Simple): Creating & Chaining a Timer Promise
function wait(ms, label) {
  return new Promise((resolve) => setTimeout(() => resolve(label), ms));
}

wait(10, "Step 1")
  .then((res) => {
    console.log("1.", res);
    return wait(10, "Step 2"); // Return the next Promise to chain flatly!
  })
  .then((res) => console.log("2.", res))
  .catch((err) => console.error(err))
  .finally(() => console.log("3. Timer chain finished"));

// Example 2 (Real Node.js Usage): Chaining `fs/promises` File Workflow + Cleanup
const tmpFile = path.join(os.tmpdir(), `prom-chain-${Date.now()}.json`);

fsp.writeFile(tmpFile, JSON.stringify({ count: 1 }), "utf8")
  .then(() => fsp.readFile(tmpFile, "utf8"))
  .then((raw) => JSON.parse(raw))
  .then((data) => {
    data.count += 1;
    return fsp.writeFile(tmpFile, JSON.stringify(data), "utf8").then(() => data);
  })
  .then((updated) => console.log("4. Updated JSON file:", updated))
  .catch((err) => console.error("File chain error:", err.message))
  .finally(() => fsp.rm(tmpFile, { force: true }));

/*
8. LINE-BY-LINE EXPLANATION
- Each `.then()` returns a Promise (either `wait(...)` or `fsp.*`), passing its
  resolved value to the next `.then()`.
- If `writeFile`, `readFile`, or `JSON.parse` throws, execution jumps directly to `.catch()`.
- `.finally()` deletes `tmpFile` whether the chain succeeded or failed!

9. EXPECTED OUTPUT
1. Step 1
4. Updated JSON file: { count: 2 }
2. Step 2
3. Timer chain finished

10. HOW NODE.JS EXECUTES THIS
Resolved/rejected Promise reactions are queued in the **Microtask Queue** and run
asynchronously after the current synchronous stack clears.

11. COMMON MISTAKES
- Mistake 1: Forgetting `return` inside `.then(() => { fsp.readFile(...); })` -> next
  `.then()` receives `undefined` and runs too early!
- Mistake 2: Nesting `.then()` inside `.then()` (re-creating callback hell!).

12. WHEN TO USE IT IN REAL PROJECTS
Use Promises when building reusable async helpers or chaining simple steps; use
`async/await` for multi-step business logic.

13. IMPORTANT INTERVIEW POINTS
1. What are the 3 Promise states? `pending`, `fulfilled`, `rejected`.
2. What happens if `.catch()` returns a normal value (doesn't rethrow)? The chain
   **recovers** and subsequent `.then()` blocks WILL run!

14. QUICK REVISION NOTES
- Always `return` Promises inside `.then()` when chaining.
- One `.catch()` handles errors from every step above it.
- `.finally()` always executes for cleanup (closing files/connections).

15. PRACTICE EXERCISES
1. Break `JSON.parse` above with invalid JSON and verify `.catch()` runs AND `.finally()` still deletes `tmpFile`.
2. Explain why forgetting `return` inside `.then()` causes `undefined` in the next `.then()`.
*/
