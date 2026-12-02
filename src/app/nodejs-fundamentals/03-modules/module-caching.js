// ============================================================
// 1. CONCEPT NAME: Module Caching in Node.js
// ============================================================

/*
2. WHAT IS IT?
The FIRST time you `require("./config")` in a Node.js process, Node loads,
executes, and **caches** its `module.exports` inside `require.cache`.
Every future `require("./config")` in ANY file returns that EXACT SAME cached
object WITHOUT re-running `config.js`!

3. WHY DO WE NEED IT?
1. Performance: Reading and compiling files from disk on every `require()` would be slow.
2. Shared Singleton State: Configuration or an in-memory store initialized once can
   be shared safely across files.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents duplicate file reads and accidental re-initialization of shared resources.

5. SIMPLE REAL-LIFE ANALOGY
Like downloading a movie once to your phone (`require.cache`): the second time
you hit Play, it opens instantly from cache instead of downloading all over again.

6. BASIC SYNTAX
const a = require("./counter"); // Executes counter.js once, caches result
const b = require("./counter"); // Returns the SAME cached exports (`a === b`)!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

// Example 1 & 2: Proving a Module Runs Only Once & Shares Cached Instance
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "node-cache-demo-"));
const modPath = path.join(tmpDir, "singleton.js");

fs.writeFileSync(
  modPath,
  `
  console.log("-> singleton.js executed!");
  let hits = 0;
  module.exports = {
    increment() { return ++hits; },
  };
  `,
  "utf8"
);

const firstLoad = require(modPath);
const secondLoad = require(modPath); // Does NOT print "singleton.js executed!" again!

console.log("Same cached reference?", firstLoad === secondLoad); // true
console.log("Call via firstLoad:", firstLoad.increment());   // 1
console.log("Call via secondLoad:", secondLoad.increment()); // 2 (shared!)

// Clean up cache entry & temp folder
delete require.cache[require.resolve(modPath)];
fs.rmSync(tmpDir, { recursive: true, force: true });

/*
8. LINE-BY-LINE EXPLANATION
- First `require(modPath)` runs `singleton.js` and prints `"-> singleton.js executed!"`.
- Second `require(modPath)` hits `require.cache` and returns the exact same object.
- Calling `secondLoad.increment()` increments the SAME `hits` closure (`1 -> 2`).

9. EXPECTED OUTPUT
-> singleton.js executed!
Same cached reference? true
Call via firstLoad: 1
Call via secondLoad: 2

10. HOW NODE.JS EXECUTES THIS
`require(id)` resolves the absolute file path -> checks `require.cache[resolvedPath]`
-> if present, returns `.exports` immediately; otherwise runs and caches it.

11. COMMON MISTAKES
- Mistake 1: Expecting `require("./user")` to return a fresh object on every call
  (if a module exports mutable state `{ count: 0 }`, all files share that object!
  Export a **factory function** `() => ({ count: 0 })` when you want fresh instances!).
- Mistake 2: Case mismatch on Windows (`require("./User")` vs `require("./user")`)
  can create two separate cache entries on case-insensitive filesystems!

12. WHEN TO USE IT IN REAL PROJECTS
- Export singletons (config, logger) directly; export factory functions or classes
  when callers need separate instances.

13. IMPORTANT INTERVIEW POINTS
1. If two files `require("./db")` in Node, how many times does `db.js` execute? **Once!**
2. How do you avoid shared mutable state bugs caused by module caching? Export a
   function/class (`createStore()`) rather than a mutable object literal.

14. QUICK REVISION NOTES
- Modules are cached after the first `require()`/`import` by resolved file path.
- Subsequent requires return the same cached `module.exports` without re-running code.
- Export functions/classes when you want fresh state per caller.

15. PRACTICE EXERCISES
1. Check `Object.keys(require.cache)` in a script to see cached module paths.
2. Rewrite `singleton.js` above to export a factory `createCounter()` instead.
*/
