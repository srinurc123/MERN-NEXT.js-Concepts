// ============================================================
// 1. CONCEPT NAME: What Are Modules & Module Types in Node.js
// ============================================================

/*
2. WHAT IS IT?
A module is a reusable JavaScript file (or folder) with its own private scope
that exports specific functions, objects, or values for other files to use.
Node.js has 3 categories of modules:
1. **Built-in (Core) Modules**: Ship with Node (`fs`, `path`, `os`, `http`, `events`, `crypto`).
2. **Custom (Local) Modules**: Files you write (`./utils/logger.js`).
3. **Third-Party Modules**: Installed via `npm` into `node_modules` (`dotenv`, `zod`).

3. WHY DO WE NEED IT?
Putting 5,000 lines of routes, file helpers, and config in one `index.js` makes
code impossible to read, test, or maintain across a team.

4. WHAT PROBLEM DOES IT SOLVE?
Organizes code into focused, reusable files with zero global variable collisions.

5. SIMPLE REAL-LIFE ANALOGY
Like departments in a company: Accounting (`billing.js`), Shipping (`shipping.js`),
and Security (`auth.js`) each handle their own job and share only what others need.

6. BASIC SYNTAX
const fs = require("node:fs");          // 1. Built-in (`node:` prefix is modern best practice!)
const math = require("./math");         // 2. Local custom module (starts with ./ or ../)
// const pkg = require("some-package"); // 3. Third-party module from node_modules
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const path = require("node:path"); // `node:` prefix clearly marks built-in core modules!
const os = require("node:os");
const { builtinModules } = require("node:module");

// Example 1 (Simple): Checking Built-in vs Local Module Resolution
console.log("Current OS:", os.platform());
console.log("Sample built-in modules:", builtinModules.filter((m) => !m.startsWith("_")).slice(0, 8));

// Example 2 (Real Node.js Usage): How Node Distinguishes Module Types by Path
function classifyImportSpecifier(specifier) {
  if (specifier.startsWith("node:") || builtinModules.includes(specifier)) {
    return "Built-in Core Module";
  }
  if (specifier.startsWith("./") || specifier.startsWith("../") || path.isAbsolute(specifier)) {
    return "Local Custom Module";
  }
  return "Third-Party npm Package (node_modules)";
}

console.log("fs       ->", classifyImportSpecifier("fs"));
console.log("node:fs  ->", classifyImportSpecifier("node:fs"));
console.log("./utils  ->", classifyImportSpecifier("./utils"));
console.log("dotenv   ->", classifyImportSpecifier("dotenv"));

/*
8. LINE-BY-LINE EXPLANATION
- `require("node:module").builtinModules` returns the list of every core module built into Node.
- Local modules MUST begin with `./` or `../`—otherwise Node searches `node_modules`!
- Using the `node:` prefix (`require("node:fs")`) prevents confusion with any third-party package.

9. EXPECTED OUTPUT
Current OS: win32
Sample built-in modules: [ 'assert', 'async_hooks', 'buffer', ... ]
fs       -> Built-in Core Module
node:fs  -> Built-in Core Module
./utils  -> Local Custom Module
dotenv   -> Third-Party npm Package (node_modules)

10. HOW NODE.JS EXECUTES THIS
Node checks built-in modules first, then relative file paths (`./` -> `.js`, `.json`, `/index.js`),
and otherwise walks up `node_modules` directories.

11. COMMON MISTAKES
- Mistake: Writing `require("myHelper")` instead of `require("./myHelper")` for a
  local file -> Node searches `node_modules` and throws `MODULE_NOT_FOUND`!

12. WHEN TO USE IT IN REAL PROJECTS
Split every project cleanly into folders like `src/utils/`, `src/services/`, `src/routes/`.

13. IMPORTANT INTERVIEW POINTS
1. What are the 3 types of modules in Node.js? Built-in (Core), Local (Custom), Third-party.
2. Why use `node:fs` instead of `fs`? Explicitly forces Node's built-in core module
   and signals clearly to readers that it's a core module.

14. QUICK REVISION NOTES
- Modules keep scope private and organize code cleanly.
- Local imports always start with `./` or `../`.
- Prefer `node:` prefix (`node:fs`, `node:path`) in modern Node.js.

15. PRACTICE EXERCISES
1. Print `builtinModules.includes("http")` and `builtinModules.includes("express")`.
2. Explain what happens if you forget `./` when requiring a file in the same folder.
*/
