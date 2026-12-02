// ============================================================
// 1. CONCEPT NAME: How Node.js Executes JavaScript (Module Wrapper)
// ============================================================

/*
2. WHAT IS IT?
When you run `node app.js`, Node does NOT run your file directly in global scope.
In CommonJS, Node wraps your file inside a hidden **Module Wrapper Function**:
  `(function(exports, require, module, __filename, __dirname) { ...your code... });`
Then V8 compiles and runs it, drains any scheduled async callbacks in the Event
Loop, and exits once nothing is left waiting!

3. WHY DO WE NEED IT?
That wrapper explains two huge mysteries:
1. Why variables you declare at top level stay PRIVATE to that file!
2. Where `require`, `module`, `exports`, `__filename`, and `__dirname` magically come from!

4. WHAT PROBLEM DOES IT SOLVE?
Prevents file-to-file variable collisions (global pollution) and injects per-file
path and module helpers automatically.

5. SIMPLE REAL-LIFE ANALOGY
Every `.js` file gets placed inside its own sealed envelope (the wrapper function)
with 5 personal tools stamped inside (`require`, `module`, `exports`, `__filename`, `__dirname`).

6. BASIC SYNTAX
// Inside any CommonJS `.js` file, these 5 parameters are automatically in scope:
console.log(__filename, __dirname);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("path");

// Example 1 (Simple): Inspecting the 5 Wrapper Arguments
console.log("1. __filename:", path.basename(__filename));
console.log("2. __dirname:", path.basename(__dirname));
console.log("3. module.exports === exports:", module.exports === exports);
console.log("4. `arguments.length` inside module wrapper:", arguments.length); // 5!

// Example 2 (Real Node.js Usage): Top-Level Variables Stay Private to This Module
const privateSecret = "Not on global!";
console.log("5. Is `privateSecret` on `global`?", global.privateSecret); // undefined!

/*
8. LINE-BY-LINE EXPLANATION
- `__filename` is the full absolute path to this file; `__dirname` is its folder.
- `arguments.length` is `5` because our top-level code is actually running inside
  Node's 5-parameter wrapper function!
- `const privateSecret` stays scoped to that wrapper function, never polluting `global`.

9. EXPECTED OUTPUT
1. __filename: how-nodejs-executes-js.js
2. __dirname: 01-fundamentals
3. module.exports === exports: true
4. `arguments.length` inside module wrapper: 5
5. Is `privateSecret` on `global`? undefined

10. HOW NODE.JS EXECUTES THIS
1. Node loads file text from disk -> wraps it in the 5-param function.
2. V8 compiles & executes the wrapper synchronously top-to-bottom.
3. If timers/servers/promises are active, Node enters the Event Loop until empty, then exits.

11. COMMON MISTAKES
- Mistake: Trying to use `__dirname` or `__filename` in an ES Module (`.mjs` / `"type": "module"`)!
  ES Modules don't use the CJS wrapper—use `import.meta.dirname` / `import.meta.filename` (Node 20.11+) or `fileURLToPath(import.meta.url)`.

12. WHEN TO USE IT IN REAL PROJECTS
Always use `__dirname` (with `path.join`) when building relative paths to files in
CommonJS so scripts work no matter which folder `node` was started from!

13. IMPORTANT INTERVIEW POINTS
1. What is the Module Wrapper Function in Node.js? The 5-argument IIFE wrapping
   every CommonJS file (`exports, require, module, __filename, __dirname`).
2. Why does Node keep running after reaching the last line of `server.js`?
   Because `http.createServer().listen()` keeps an active handle in the Event Loop!

14. QUICK REVISION NOTES
- CommonJS wraps every file in a 5-parameter function for scope isolation.
- Provides `exports`, `require`, `module`, `__filename`, `__dirname`.
- Node exits only when the Call Stack AND Event Loop have no pending work left.

15. PRACTICE EXERCISES
1. Log `typeof require` and `typeof module` at the top level of a `.js` file.
2. Build the path to `../README.md` using `path.join(__dirname, "..", "README.md")`.
*/
