// ============================================================
// 1. CONCEPT NAME: CommonJS vs ES Modules (`require` vs `import`)
// ============================================================

/*
2. WHAT IS IT?
Node.js supports two module systems:
- **CommonJS (CJS)**: `require()` & `module.exports` (default when `"type"` is omitted).
- **ES Modules (ESM)**: `import` & `export` (standard JS modules).

3. WHY DO WE NEED IT?
Almost every Node.js interview asks you to compare CommonJS and ES Modules, and
real companies have both legacy CJS services and modern ESM apps.

4. WHAT PROBLEM DOES IT SOLVE?
Helps you migrate, debug `"Cannot use import statement outside a module"`, and
interop cleanly between CJS and ESM packages.

5. SIMPLE REAL-LIFE ANALOGY
- CommonJS (`require`): Asking for tools on-demand while walking through the workshop
  (dynamic, synchronous, can even be inside an `if` statement).
- ES Modules (`import`): Ordering all tools on a fixed checklist BEFORE work starts
  (static, async-friendly, unused tools can be skipped / tree-shaken).

6. BASIC SYNTAX
// CJS:  const fs = require("node:fs");     module.exports = { fn };
// ESM:  import fs from "node:fs";          export { fn };
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1: Dynamic `require()` Inside a Condition (Allowed in CJS, NOT Static `import`!)
const isProd = process.env.NODE_ENV === "production";
const pathMod = isProd ? require("node:path").posix : require("node:path");
console.log("Dynamic CJS conditional require works -> sep:", JSON.stringify(pathMod.sep));

// Example 2: Quick Reference Comparison Printed Clearly
const comparison = [
  { feature: "Syntax", commonJS: "require() / module.exports", esm: "import / export" },
  { feature: "Loading", commonJS: "Synchronous & dynamic", esm: "Asynchronous & static" },
  { feature: "Strict Mode", commonJS: "Opt-in ('use strict')", esm: "Always strict automatically" },
  { feature: "Top-level await", commonJS: "Not supported", esm: "Supported natively" },
  { feature: "__dirname", commonJS: "Built-in", esm: "Use import.meta.dirname" },
];
console.table(comparison);

/*
8. LINE-BY-LINE EXPLANATION
- Demonstrates that `require()` is just a runtime JS function call (so it can run
  conditionally), whereas static `import` statements must sit at the top level.
- Prints a clean comparison table using `console.table()`.

9. EXPECTED OUTPUT
Dynamic CJS conditional require works -> sep: "\\" (or "/")
┌─────────┬───────────────────┬──────────────────────────────┬──────────────────────────────┐
│ (index) │ feature           │ commonJS                     │ esm                          │
...

10. HOW NODE.JS EXECUTES THIS
CJS loads modules on-the-fly as `require()` lines execute; ESM builds the full
static dependency graph before executing line 1.

11. COMMON MISTAKES
- Mistake: Seeing `SyntaxError: Cannot use import statement outside a module` and
  forgetting `"type": "module"` in `package.json` (or `.mjs`).

12. WHEN TO USE IT IN REAL PROJECTS
- New projects: Prefer **ES Modules** (`"type": "module"`).
- Existing legacy Node/Nest/Express codebases: Keep **CommonJS** consistently unless migrating.

13. IMPORTANT INTERVIEW POINTS
1. `require` vs `import`: `require` is dynamic & synchronous (CommonJS); `import` is
   static (top-level), asynchronous, enables tree-shaking, and supports top-level `await`.
2. Can an ESM file `import` a CommonJS module? YES. Can a CJS file `require()` an
   ESM module? Historically no (used `await import()`), though Node 22+ added `require(esm)`
   support for sync ESM graphs without top-level await!

14. QUICK REVISION NOTES
- CJS = `require/module.exports`, sync, dynamic, `__dirname` built-in.
- ESM = `import/export`, static, strict mode auto-enabled, top-level `await`.
- Don't mix `require` and `import` inside the same file.

15. PRACTICE EXERCISES
1. Name 3 differences between `require()` and `import`.
2. How do you fix `SyntaxError: Cannot use import statement outside a module`?
*/
