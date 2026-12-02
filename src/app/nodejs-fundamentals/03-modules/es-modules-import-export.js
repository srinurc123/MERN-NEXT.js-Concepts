// ============================================================
// 1. CONCEPT NAME: ES Modules (`import` and `export`) in Node.js
// ============================================================

/*
2. WHAT IS IT?
ES Modules (ESM) is the official JavaScript module standard (`import` and `export`)
supported natively in modern Node.js (and browsers/React/Next.js).
Two ways to enable ESM in Node.js:
1. Set `"type": "module"` in `package.json` (makes all `.js` files ESM), OR
2. Use the `.mjs` file extension for individual ESM files.

3. WHY DO WE NEED IT?
Lets you use the exact same `import` / `export` syntax across frontend React and
backend Node.js, plus enables top-level `await` and static tree-shaking.

4. WHAT PROBLEM DOES IT SOLVE?
Unifies browser and Node.js module syntax into one modern standard.

5. SIMPLE REAL-LIFE ANALOGY
Speaking one universal language (`import`/`export`) in both frontend and backend
offices instead of translating between CommonJS (`require`) and ESM (`import`).

6. BASIC SYNTAX
// Named exports (many per file):
export const PORT = 3000;
export function add(a, b) { return a + b; }

// Default export (max 1 per file):
export default function startServer() {}

// Importing in another ESM file (NOTE: file extension `.js` / `.mjs` IS REQUIRED in Node ESM!):
// import startServer, { PORT, add } from "./server.js";
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

// Example 1 & 2: Dynamically Importing a Real ES Module (`.mjs`) from Node.js!
// Note: `import()` works even inside CommonJS files and returns a Promise!
async function runEsmDemo() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "node-esm-demo-"));
  const esmFile = path.join(tmpDir, "calc.mjs");

  fs.writeFileSync(
    esmFile,
    `
    export const TAX_RATE = 0.18;
    export function withTax(price) { return +(price * (1 + TAX_RATE)).toFixed(2); }
    export default function label() { return "ESM Calculator"; }
    `,
    "utf8"
  );

  // On Windows, dynamic `import()` requires a `file://` URL via `pathToFileURL`
  const esmMod = await import(pathToFileURL(esmFile).href);
  console.log("Default export:", esmMod.default());
  console.log("Named export TAX_RATE:", esmMod.TAX_RATE);
  console.log("withTax(100):", esmMod.withTax(100));

  fs.rmSync(tmpDir, { recursive: true, force: true });
}

runEsmDemo();

/*
8. LINE-BY-LINE EXPLANATION
- Creates a real `.mjs` file using `export const`, `export function`, and `export default`.
- Dynamic `import(url)` loads the ES Module asynchronously and resolves to a module
  namespace object (`esmMod.default`, `esmMod.TAX_RATE`, `esmMod.withTax`).

9. EXPECTED OUTPUT
Default export: ESM Calculator
Named export TAX_RATE: 0.18
withTax(100): 118

10. HOW NODE.JS EXECUTES THIS
Node parses ESM files statically before running them (resolving `import` graph first),
enforces strict mode automatically, and supports top-level `await`.

11. COMMON MISTAKES
- Mistake 1: Writing `import { add } from "./math"` WITHOUT `.js` in Node ESM—
  Node ESM requires explicit file extensions (`"./math.js"`)!
- Mistake 2: Using `__dirname` or `require` directly inside an ESM file (not defined
  by default—use `import.meta.dirname` in Node 20.11+ or `fileURLToPath(import.meta.url)`).

12. WHEN TO USE IT IN REAL PROJECTS
Use ESM (`"type": "module"`) for new Node.js projects so your backend syntax matches
modern frontend/Next.js and supports top-level `await`.

13. IMPORTANT INTERVIEW POINTS
1. Named vs Default export: Named exports (`export const x`) can have many per file
   and import with `{ x }`; Default export (`export default ...`) max 1 per file.
2. How do you get `__dirname` in an ES Module? `import.meta.dirname` (Node 20.11+)
   or `path.dirname(fileURLToPath(import.meta.url))`.

14. QUICK REVISION NOTES
- Enable ESM with `"type": "module"` in `package.json` or `.mjs` extension.
- Node ESM requires file extensions in relative imports (`./utils.js`).
- `import()` works dynamically in both CommonJS and ESM.

15. PRACTICE EXERCISES
1. Write a `.mjs` file exporting `default` + 2 named functions and run it with `node`.
2. Try `import os from "node:os"` inside an `.mjs` file and print `os.hostname()`.
*/
