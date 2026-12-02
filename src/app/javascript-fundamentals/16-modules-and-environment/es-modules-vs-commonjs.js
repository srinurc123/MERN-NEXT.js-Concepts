// ============================================================
// A. CONCEPT NAME: ES Modules (import/export) vs CommonJS (require/module.exports)
// ============================================================

/*
B. WHAT IS IT?
Modules split code into separate files that can share functions/values cleanly:
1. ES Modules (ESM — Modern Standard, React/Next.js/Modern Node):
   - Named exports: `export const PI = 3.14;` -> `import { PI } from "./math.js";`
   - Default export (max 1 per file): `export default function App() {}` -> `import App from "./App.js";`
2. CommonJS (CJS — Classic Node.js):
   - Export: `module.exports = { add, sub };`
   - Import: `const { add } = require("./math");`

C. WHY DO WE NEED IT?
Instead of putting 10,000 lines in one file, modules keep features organized,
prevent variable name collisions, and allow bundlers (Next.js/Vite) to tree-shake
unused code.

D. REAL-LIFE EXAMPLE
Like importing specific tools from specialized toolboxes: named exports are
labeled tools (`{ formatDate, parsePrice }`), while a default export is the box's
main signature tool.

E. SYNTAX
// ESM:
export const API_URL = "/api";           // Named export
export default function UserCard() {}    // Default export
import UserCard, { API_URL } from "./UserCard.js";

// CommonJS:
module.exports = { helperFn };
const { helperFn } = require("./helpers");
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Runnable simulation showing Named Exports, Default Export, and CommonJS pattern
const mathModule = {
  // Named exports
  add: (a, b) => a + b,
  multiply: (a, b) => a * b,
  // Default export
  default: function calculator(op, a, b) {
    return op === "add" ? a + b : a * b;
  },
};

// Destructuring simulates named imports; `.default` simulates default import
const { add, multiply } = mathModule;
const calc = mathModule.default;

console.log("Named import add(2, 3):", add(2, 3));
console.log("Default import calc('mul', 4, 5):", calc("mul", 4, 5));

// CommonJS `require` works directly in standard Node.js `.js` files:
const path = require("path");
console.log("Node built-in `path` via CommonJS:", path.basename(__filename));

/*
G. STEP-BY-STEP EXECUTION
1. ESM allows multiple named exports (`{ add, multiply }`) imported with exact names
   (or aliased via `add as sum`), plus at most one `default` export.
2. `require("path")` loads Node's built-in `path` module synchronously in CommonJS.

Expected Output:
Named import add(2, 3): 5
Default import calc('mul', 4, 5): 20
Node built-in `path` via CommonJS: es-modules-vs-commonjs.js
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake 1: Importing a named export WITHOUT `{}` (`import add from "./math"` instead of `import { add }`).
// Mistake 2: Having two `export default` statements in one file (SyntaxError!).
// Mistake 3: Using `import` in a Node `.js` file without `"type": "module"` in `package.json` or `.mjs`.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// - Use ES Modules (`import`/`export`) for all React, Next.js, and modern Node.js projects.
// - Understand CommonJS (`require`/`module.exports`) for existing Node.js codebases & configs.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Key differences ESM vs CommonJS:
//    - ESM is static (analyzed before running -> enables tree-shaking & async loading).
//    - CommonJS `require()` is dynamic & synchronous (can be inside an `if` block).
//    - ESM is automatically in `"use strict"` mode.
// 2. Named export vs Default export: Named keeps consistent names & helps refactoring;
//    Default allows any import name (`import Anything from "./file"`).

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Named exports use `{ name }`; default export has max 1 per file without `{}`.
// - ESM (`import/export`) is static and supports tree-shaking.
// - CommonJS (`require/module.exports`) is classic Node.js syntax.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. How do you rename a named import to avoid a naming conflict?
//    (Answer: `import { format as formatDate } from "./date.js";`)
// 2. Why can bundlers remove unused exports better in ESM than CommonJS? (Static analysis!)
