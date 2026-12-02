// ============================================================
// 1. CONCEPT NAME: The `node:util` Core Module
// ============================================================

/*
2. WHAT IS IT?
`node:util` is Node's utility toolbox. Its most important everyday tools for a
1-year developer are:
1. `util.promisify(callbackFn)`: Converts an old `(err, data)` callback function
   into a modern Promise-returning function (`async/await` friendly!).
2. `util.format(...)`: Printf-style string formatting (`%s`, `%d`, `%j`).
3. `util.inspect(obj, { depth: null })`: Prints deeply nested objects cleanly.

3. WHY DO WE NEED IT?
Many older Node libraries (or `zlib.gzip`, `dns.lookup`, legacy helpers) still use
error-first callbacks instead of Promises. `util.promisify` upgrades them in 1 line!

4. WHAT PROBLEM DOES IT SOLVE?
Bridges legacy callback-based APIs with modern `async/await` cleanly.

5. SIMPLE REAL-LIFE ANALOGY
An adapter plug: lets an older callback-style appliance plug straight into a
modern `async/await` socket without rewriting the appliance.

6. BASIC SYNTAX
const util = require("node:util");
const waitAsync = util.promisify(setTimeout);
const inspectDeep = util.inspect(nestedObj, { depth: null, colors: true });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const util = require("node:util");

// Example 1 (Simple): Promisifying a Callback Function
function fetchUserCallback(id, cb) {
  setTimeout(() => {
    if (id <= 0) return cb(new Error("Invalid user ID"));
    cb(null, { id, name: "Asha" });
  }, 10);
}

// Upgrade callback function -> Promise function in 1 line!
const fetchUserAsync = util.promisify(fetchUserCallback);

async function runDemo() {
  const user = await fetchUserAsync(1);
  console.log("Promisified result:", user);

  // Example 2 (Real Node.js Usage): `util.inspect` for Deep Nested Objects & `util.format`
  const deepObj = { a: { b: { c: { d: "Hidden by normal console.log!" } } } };
  console.log("Deep inspect:", util.inspect(deepObj, { depth: null, breakLength: Infinity }));
  console.log(util.format("User %s (#%d) logged in", user.name, user.id));
}
runDemo();

/*
8. LINE-BY-LINE EXPLANATION
- `util.promisify(fetchUserCallback)` wraps `fetchUserCallback` so `cb(err, val)`
  rejects on `err` and resolves with `val`.
- `util.inspect(deepObj, { depth: null })` shows ALL nesting levels (normal
  `console.log` truncates beyond depth 2 as `[Object]`!).

9. EXPECTED OUTPUT
Promisified result: { id: 1, name: 'Asha' }
Deep inspect: { a: { b: { c: { d: 'Hidden by normal console.log!' } } } }
User Asha (#1) logged in

10. HOW NODE.JS EXECUTES THIS
`util.promisify` returns a wrapper function creating `new Promise(...)` and
passing an internal `(err, result)` callback to the original function.

11. COMMON MISTAKES
- Mistake: Using `util.promisify` on a function that does NOT follow Node's
  error-first `(err, result)` convention (like `fs.exists` or `setTimeout(cb, ms)`
  where callback is the FIRST arg, though `setTimeout` has custom promisify support!).

12. WHEN TO USE IT IN REAL PROJECTS
- Wrapping legacy callback libraries (like `zlib.gzip`, `child_process.exec`).
- Debugging deeply nested API objects with `util.inspect(obj, { depth: null })`.

13. IMPORTANT INTERVIEW POINTS
1. What does `util.promisify()` do and what requirement must the input function meet?
   Converts a callback function into a Promise-based one; the original function
   must take an error-first `(err, value)` callback as its LAST argument.

14. QUICK REVISION NOTES
- `util.promisify(fn)` turns error-first callback functions into `async/await` functions.
- `util.inspect(obj, { depth: null })` prints deeply nested objects completely.
- `util.types` safely checks built-in types (e.g., `util.types.isDate(x)`).

15. PRACTICE EXERCISES
1. Promisify `zlib.gzip` (`require("node:zlib").gzip`) using `util.promisify` and compress `"Hello"`.
2. Print a 5-level nested object with `console.log` vs `util.inspect(obj, { depth: null })`.
*/
