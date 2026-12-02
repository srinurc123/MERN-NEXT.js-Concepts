// ============================================================
// 1. CONCEPT NAME: CommonJS (`require` and `module.exports`) & Code Organization
// ============================================================

/*
2. WHAT IS IT?
CommonJS (CJS) is Node.js's classic module system:
- `module.exports = ...` defines what a file shares with other files.
- `const x = require("./file")` loads and returns whatever that file assigned to `module.exports`.

3. WHY DO WE NEED IT?
Lets you split large logic into small, testable files (`math.js`, `logger.js`,
`userStore.js`) and wire them together cleanly.

4. WHAT PROBLEM DOES IT SOLVE?
Allows multi-file Node.js applications without global variables.

5. SIMPLE REAL-LIFE ANALOGY
Think of `module.exports` as a shop's display counter (what the file sells to
outsiders), and `require()` as walking up to buy those items. Anything NOT put
on `module.exports` stays in the backroom (private!).

6. BASIC SYNTAX
// In math.js:
function add(a, b) { return a + b; }
module.exports = { add };

// In app.js:
const { add } = require("./math");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Example 1 & 2: Creating a Temp Custom Module, Requiring It, and Cleaning Up
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "node-cjs-demo-"));
const formatterPath = path.join(tmpDir, "formatter.js");

fs.writeFileSync(
  formatterPath,
  `
  const SECRET_PREFIX = "[APP]"; // Private to formatter.js!
  function formatLog(msg) { return SECRET_PREFIX + " " + msg; }
  function formatPrice(n) { return "₹" + Number(n).toFixed(2); }
  module.exports = { formatLog, formatPrice };
  `,
  "utf8"
);

// Require our custom module just like a real project file!
const { formatLog, formatPrice } = require(formatterPath);
console.log(formatLog("Server initialized"));
console.log("Formatted price:", formatPrice(250));

// Clean up temporary demo folder
fs.rmSync(tmpDir, { recursive: true, force: true });

/*
8. LINE-BY-LINE EXPLANATION
- `formatter.js` keeps `SECRET_PREFIX` private and exposes `{ formatLog, formatPrice }`
  via `module.exports`.
- `require(formatterPath)` executes `formatter.js` synchronously and returns that
  exact `module.exports` object, destructured into `{ formatLog, formatPrice }`.

9. EXPECTED OUTPUT
[APP] Server initialized
Formatted price: ₹250.00

10. HOW NODE.JS EXECUTES THIS
`require()` resolves the path -> wraps `formatter.js` in the 5-param module wrapper
-> runs it -> returns `module.exports`.

11. COMMON MISTAKES
- Mistake 1: Circular `require()` (`a.js` requires `b.js` and `b.js` requires `a.js`)
  -> one file gets a partial/empty object! Keep dependencies one-directional (acyclic).
- Mistake 2: Forgetting `./` on relative paths.

12. WHEN TO USE IT IN REAL PROJECTS
In any CommonJS Node.js project, organize modules by feature or responsibility
(`config.js`, `fileStore.js`, `routes.js`, `server.js`).

13. IMPORTANT INTERVIEW POINTS
1. Can `module.exports` export a single function/class OR an object of many helpers?
   YES—anything (`module.exports = fn` or `module.exports = { a, b }`).
2. Is `require()` synchronous or asynchronous? **Synchronous** (fine at app startup,
   avoid calling dynamically inside hot request handlers!).

14. QUICK REVISION NOTES
- `module.exports` defines what a CommonJS module exposes.
- `require("./path")` loads it synchronously and returns `module.exports`.
- Everything not attached to `module.exports` remains private to that file.

15. PRACTICE EXERCISES
1. Create two files `math.js` (exporting `add`, `sub`) and `index.js` (requiring them).
2. Also try exporting a single function `module.exports = function greet() {}` and calling it.
*/
