// ============================================================
// 1. CONCEPT NAME: Node.js vs JavaScript & Node.js vs Browser JS
// ============================================================

/*
2. WHAT IS IT?
- JavaScript: The programming language specification (variables, loops, functions,
  Promises, classes) defined by ECMAScript.
- Browser JS: JavaScript + Web APIs (`window`, `document`, `localStorage`, DOM events).
- Node.js: JavaScript + Server/OS APIs (`process`, `fs`, `path`, `http`, `Buffer`).

3. WHY DO WE NEED IT?
Knowing which APIs belong to core JS vs Browser vs Node.js prevents bugs like
`ReferenceError: document is not defined` in backend code or `fs is not available`
in frontend code.

4. WHAT PROBLEM DOES IT SOLVE?
Clarifies the boundary between universal JavaScript logic (works everywhere) and
environment-specific capabilities (DOM vs Filesystem).

5. SIMPLE REAL-LIFE ANALOGY
JavaScript is the English language. Browser JS is English spoken in a hospital
(uses medical tools like `document`), while Node.js is English spoken in a factory
(uses warehouse tools like `fs` and `process`).

6. BASIC SYNTAX
// Universal JS: `[1, 2, 3].map(x => x * 2)` -> works in BOTH!
// Browser only: `document.querySelector("#app")`
// Node.js only: `require("fs")`, `process.cwd()`
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Checking Environment Globals Safely
function inspectCapabilities() {
  console.log("Has `document` (Browser)?", typeof document !== "undefined");
  console.log("Has `window` (Browser)?", typeof window !== "undefined");
  console.log("Has `process` (Node.js)?", typeof process !== "undefined");
  console.log("Has `globalThis` (Universal)?", typeof globalThis !== "undefined");
}
inspectCapabilities();

// Example 2 (Real Node.js Usage): Writing Universal vs Node-Only Helpers
function formatCurrency(amount) {
  // Pure JS -> runs identically in Chrome AND Node.js!
  return `₹${Number(amount).toFixed(2)}`;
}

function getCurrentWorkingFolder() {
  // Node-only -> safely guarded if code might ever run elsewhere
  if (typeof process === "undefined") return "N/A";
  return process.cwd();
}

console.log("Price:", formatCurrency(499));
console.log("Working Dir:", getCurrentWorkingFolder());

/*
8. LINE-BY-LINE EXPLANATION
- `typeof document !== "undefined"` safely returns `false` in Node without crashing.
- `globalThis` is the standard global object across both Browser (`window`) and Node (`global`).
- `process.cwd()` returns the folder where `node` was launched.

9. EXPECTED OUTPUT
Has `document` (Browser)? false
Has `window` (Browser)? false
Has `process` (Node.js)? true
Has `globalThis` (Universal)? true
Price: ₹499.00
Working Dir: <your current directory>

10. HOW NODE.JS EXECUTES THIS
Node sets up `global` (and aliases `globalThis`), `process`, and built-in modules,
while never creating `window` or `document` because there is no browser page/DOM.

11. COMMON MISTAKES
- Mistake: Checking `if (window)` instead of `if (typeof window !== "undefined")`
  -> throws `ReferenceError: window is not defined` in Node.js!

12. WHEN TO USE IT IN REAL PROJECTS
When sharing validation/formatting utilities between frontend and Node.js backend,
keep shared files pure JS and isolate `fs`/`process` inside Node-only modules.

13. IMPORTANT INTERVIEW POINTS
1. Node.js vs JavaScript: JS is the language; Node.js is a runtime for executing JS.
2. Node.js vs Browser JS:
   - Browser has `window`, `document` (DOM), `localStorage`, sandboxed from OS files.
   - Node.js has `global`, `process`, `fs`, `http`, `Buffer`, full OS/network access.

14. QUICK REVISION NOTES
- JavaScript = language; Node.js = server runtime; Browser = client runtime.
- Node has no DOM (`window`/`document`); Browser has no `fs`/`process`.
- `globalThis` works in every modern JS environment.

15. PRACTICE EXERCISES
1. Write a function `isNodeRuntime()` that returns `true` only when running in Node.js.
2. List 3 APIs available in Node.js that do not exist in the browser.
*/
