/**
 * File: 04-modules.js
 * Topics Covered: CommonJS vs ES Modules, require() Resolution & Caching, module.exports vs exports, Circular Dependencies
 * Node.js Version: Node.js 14+ (ESM stable), Node.js 20.11+ (import.meta.dirname), Node.js 22.12+ (require(esm) unflagged)
 *
 * Questions in this file (BOTH CommonJS and ES Modules examples shown):
 * (7) CommonJS vs ES Modules
 * (8) How require works, module caching, module.exports vs exports, and circular dependencies
 */

"use strict";

const Module = require("node:module");

// ============================================================================
// QUESTION 7: CommonJS vs ES Modules (Easy)
// ============================================================================

/*
1. Question title + difficulty
   CommonJS vs ES Modules (Easy)

2. Why interviewers ask this
   Every real Node codebase today deals with migrating or interoperating between legacy CommonJS
   (`require`) and modern standard ES Modules (`import/export`), plus subtle live-binding bugs.

3. What problem it solves
   Solves namespace pollution and dependency management so JavaScript applications can split code
   across files cleanly—both in Node.js (CJS/ESM) and browsers (ESM).

4. Explanation in simple English
   - CommonJS (CJS): Node's original module system (`require` / `module.exports`). Loads synchronously
     at runtime, copies exported values, wraps files in a function giving `__dirname`, `__filename`,
     `exports`, `require`, `module`. Active by default for `.js` unless `package.json` has `"type": "module"`.
   - ES Modules (ESM): Official JS standard (`import` / `export`). Parsed statically before execution
     (allowing tree-shaking in bundlers), supports top-level `await`, uses **live read-only bindings**,
     and requires `.mjs` or `"type": "module"`.

5. Code: showing BOTH CommonJS and ES Modules side-by-side
*/

// ---------- STYLE A: CommonJS (CJS) ----------
// file: math.cjs (or .js without "type": "module")
const cjsCounterModule = (() => {
  let count = 0;
  function increment() {
    count += 1;
  }
  // CJS exports a SNAPSHOT copy of primitive `count` at export time!
  return { count, increment };
})();

// ---------- STYLE B: ES Modules (ESM) Reference Code ----------
/*
// package.json -> { "type": "module" }   OR   file: math.mjs

// Named & Default Exports (ESM):
export let count = 0;
export function increment() {
  count += 1; // Updates the LIVE binding seen by importers!
}
export default function multiply(a, b) {
  return a * b;
}

// Consumer (app.mjs):
import multiply, { count, increment } from "./math.mjs"; // Explicit extension required in ESM!
import { readFile } from "node:fs/promises";
console.log(count); // 0
increment();
console.log(count); // 1 (LIVE binding reflects update, unlike CJS!)

// Node 20.11+ equivalent of __dirname / __filename in ESM:
console.log(import.meta.dirname, import.meta.filename);
*/

// Dynamic import() works inside BOTH CommonJS and ES Modules!
async function loadModuleDynamicallyInBothSystems() {
  // Returns a Promise resolving to the Module Namespace Object (works even for ESM inside CJS!)
  const pathMod = await import("node:path");
  return pathMod.basename(__filename);
}

/*
6. How it works internally / flow
   - CommonJS: `require(id)` runs synchronously on the main thread during code execution -> conditional
     `if (prod) require('./prod')` works synchronously.
   - ES Modules: Asynchronous 3-phase loader:
     1. Construction: parse `import` statically, download/read files, resolve module graph.
     2. Instantiation: allocate live memory bindings (boxes) for exports and imports.
     3. Evaluation: execute code top-down (supports top-level `await`).

7. Expected output
   Demonstrates that CJS copied primitive `count` remains `0` after `increment()`, whereas dynamic
   `await import('node:path')` works right inside CommonJS and prints `04-modules.js`.

8. Edge cases and gotchas
   - File extensions are optional in CJS (`require('./foo')`), **mandatory** in Node ESM (`import './foo.js'`).
   - JSON import: `require('./data.json')` works natively in CJS; in ESM it requires import
     attributes (`import data from './data.json' with { type: 'json' }`, Node 20+).
   - Starting in Node.js **v22.12+**, synchronous `require()` of ESM modules without top-level
     `await` is supported cleanly (`require(esm)` enabled by default)!

9. Performance and security notes
   - Static ESM `import` lets tools like Webpack/Rollup/esbuild perform tree-shaking (dead-code elimination).
   - CommonJS `require` cannot be statically tree-shaken cleanly when conditional/dynamic paths are used.

10. Common follow-up questions
    Q1: Can CommonJS import an ES Module?
    A1: Always via async `await import('./esm.mjs')`; and synchronously via `require('./esm.mjs')`
        in Node v22.12+ (if the ESM file has no top-level `await`).
    Q2: What replaces `__dirname` and `__filename` in ESM?
    A2: `import.meta.dirname` and `import.meta.filename` (Node 20.11+), or `fileURLToPath(import.meta.url)`.
    Q3: Why does top-level `this` differ?
    A3: In CJS top-level `this === module.exports`; in ESM top-level `this === undefined`.

11. Mistakes to avoid
    - Importing `"./utils"` without `.js` in Node ESM.
    - Assuming `exports.count` in CJS stays updated automatically when a local `let count` changes.

12. One-line answer
    CommonJS loads synchronously with `require`/`module.exports` using value copies, while ES Modules
    are the async static standard with `import`/`export`, live bindings, and top-level `await`.
*/


// ============================================================================
// QUESTION 8: How require works, module caching, module.exports vs exports, and circular dependencies (Medium)
// ============================================================================

/*
1. Question title + difficulty
   How require works, module caching, module.exports vs exports, and circular dependencies (Medium)

2. Why interviewers ask this
   Understanding module wrapping, `require.cache`, and circular dependencies separates developers who
   copy snippets from engineers who debug real singleton state and partial-import `TypeError` bugs.

3. What problem it solves
   Prevents modules from re-executing on every import (creating singletons), explains why reassigning
   `exports = fn` silently exports `{}` instead, and teaches how to break circular import loops.

4. Explanation in simple English
   Step 1 (Resolving): Finds file path: core module (`node:fs`) -> local (`./`, `../`) -> `node_modules`
           walking up parent folders. Checks `.js`, `.json`, `.node`, or folder `index.js` / `package.json`.
   Step 2 (Loading & Wrapping): Reads file and wraps code in Node's IIFE:
           `(function(exports, require, module, __filename, __dirname) { ...your code... });`
   Step 3 (Evaluating & Caching): Runs once and stores `module` in `require.cache[resolvedPath]`.
           Future `require()` calls return `module.exports` immediately from cache!
   Step 4 (`module.exports` vs `exports`): `exports` starts as an alias pointing to `module.exports`.
           Node ONLY returns `module.exports`! Mutating `exports.a = 1` works; doing `exports = fn`
           breaks the reference and returns `{}`.
   Step 5 (Circular dependencies): When A requires B and B requires A:
           In CJS: B receives A's **partially populated** `module.exports` snapshot before A finishes.
           In ESM: Live bindings still exist, so referencing an exported `let/const` BEFORE A initializes
           it throws a `ReferenceError` (TDZ), whereas hoisted `function` declarations still work!

5. Code: showing BOTH CommonJS and ES Modules mechanics
*/

function inspectModuleWrapperAndExportsTrap() {
  // Show the actual wrapper Node uses around every CommonJS file!
  const wrapperPreview = `${Module.wrapper[0]} /* code */ ${Module.wrapper[1]}`;

  // Simulate Node passing `module` and `exports` alias into the wrapper:
  const fakeModule = { exports: {} };
  let fakeExports = fakeModule.exports;

  // WRONG WAY: Reassigning `exports` breaks the link to `module.exports`!
  fakeExports = function brokenExport() {
    return "never returned by require()";
  };
  void fakeExports;
  const wrongReturnedValue = fakeModule.exports; // Still {}!

  // RIGHT WAY: Always reassign `module.exports`, or attach properties cleanly.
  fakeModule.exports = function properExport() {
    return "properly exported";
  };

  return {
    wrapperPreview,
    wrongReturnedType: typeof wrongReturnedValue, // 'object' ({})
    rightReturnedCall: fakeModule.exports(),
    isCachedSelf: Boolean(require.cache[__filename]),
  };
}

// Simulating Circular Dependencies in BOTH CommonJS and ES Modules:
/*
// --- ESM Circular Example (.mjs) ---
// a.mjs:
import { getB } from "./b.mjs";
export const nameA = "ModuleA";
export function run() { return getB(); }
// b.mjs:
import { nameA } from "./a.mjs";
export function getB() { return nameA; } // Safe ONLY if called after a.mjs evaluates `nameA`!
// Calling `console.log(nameA)` at top level of b.mjs throws ReferenceError (TDZ)!
*/

function simulateCjsCircularDependency() {
  // Simulates Node's cache insertion BEFORE evaluation finishes:
  const cache = {};
  function fakeRequire(name) {
    if (cache[name]) return cache[name].exports; // Break cycle by returning incomplete exports!
    const mod = { exports: {} };
    cache[name] = mod; // Registered in cache BEFORE executing body!

    if (name === "A") {
      mod.exports.early = "A-before-B";
      const bExports = fakeRequire("B");
      mod.exports.late = "A-after-B";
      return { sawFromB: bExports, finalA: mod.exports };
    }
    if (name === "B") {
      const partialA = fakeRequire("A"); // Cache hit -> gets partial A without `late`!
      mod.exports.aKeysSeenByB = Object.keys(partialA);
      return mod.exports;
    }
  }
  return fakeRequire("A");
}

/*
6. How it works internally / flow
   `require(id)` -> `Module._resolveFilename` -> check `Module._cache` -> if miss, insert empty
   `Module` instance into `Module._cache` (this prevents infinite loops on circular imports) -> compile
   wrapped code via `vm` -> run body -> return `module.exports`.

7. Expected output
   Prints `Module.wrapper`, proves `exports = fn` leaves `module.exports` as `{}`, confirms `__filename`
   is inside `require.cache`, and shows B seeing `['early']` instead of `['early', 'late']` on circular CJS.

8. Edge cases and gotchas
   - Case sensitivity: `"./User"` and `"./user"` act as DIFFERENT cache entries on macOS/Windows
     case-insensitive filesystems, executing the module twice! Match exact casing always.
   - Modifying an exported object in one file mutates the shared cached singleton everywhere.
   - Exporting a function via `module.exports = fn` overwrites previous `exports.helper = ...` unless
     attached directly (`module.exports.helper = ...`).

9. Performance and security notes
   - `require.cache` caching means loading dependencies at app startup is fast afterwards; never clear
     `require.cache` dynamically in production hot paths (memory leaks + slow synchronous disk reads).

10. Common follow-up questions
    Q1: How do you fix a circular dependency?
    A1: Extract shared logic into a third module C, use dependency injection, or move `require()` inside
        the function that needs it rather than top-level.
    Q2: What happens if you call `delete require.cache[require.resolve('./cfg')]`?
    A2: The next `require('./cfg')` re-reads from disk and re-executes the file.
    Q3: Why can't top-level variables inside one Node file collide with another file?
    A3: Because Node wraps every CJS file in its own function scope (and ESM gives each module its
        own lexical module scope).

11. Mistakes to avoid
    - Writing `exports = MyClass` instead of `module.exports = MyClass`.
    - Mixing `module.exports = ...` and `exports.x = ...` in the same file.
    - Ignoring circular dependency warnings—refactor shared types/helpers into a third module.

12. One-line answer
    `require` resolves the file, checks `require.cache`, inserts a module entry first (causing
    partial exports in circular deps), wraps the file in a function passing `exports` as an alias
    to `module.exports`, and returns `module.exports`.
*/

// --- Executable Demo ---
async function main() {
  console.log("=== Q7: CommonJS vs ES Modules ===");
  console.log("CJS snapshot count before increment:", cjsCounterModule.count);
  cjsCounterModule.increment();
  console.log("CJS snapshot count after increment:", cjsCounterModule.count, "(remains 0!)");
  console.log("Dynamic import() from inside CJS:", await loadModuleDynamicallyInBothSystems());

  console.log("\n=== Q8: require Internals, exports Trap & Circular Deps ===");
  console.log("Module inspection:", inspectModuleWrapperAndExportsTrap());
  console.log("Circular CJS simulation:", simulateCjsCircularDependency());
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
