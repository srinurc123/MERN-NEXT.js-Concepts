// ============================================================
// A. CONCEPT NAME: JavaScript in Browsers vs Node.js
// ============================================================

/*
B. WHAT IS IT?
JavaScript can run in two main environments (runtimes):
1. Browser (Chrome, Firefox, Safari): Runs client-side UI code with access to
   `window`, `document` (DOM), `localStorage`, `fetch`, and user events.
2. Node.js (Server / CLI): Runs JS outside the browser with access to `process`,
   file system (`fs`), OS, network sockets, and databases—NO `document` or `window`!

C. WHY DO WE NEED IT?
In Next.js (full-stack React), some code runs on the Node.js server and some runs
in the browser! Mixing up browser-only APIs (`window`, `localStorage`) in server
code causes `ReferenceError: window is not defined`.

D. REAL-LIFE EXAMPLE
A chef (JS engine) can cook in a food truck (Browser: serves customers directly
via window) or a central kitchen (Node.js: accesses warehouse/files, no walk-up window).

E. SYNTAX
// Cross-environment safe checks:
const isBrowser = typeof window !== "undefined";
const runtimeGlobal = globalThis; // Works in BOTH Browser and Node.js!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

function detectEnvironment() {
  const hasWindow = typeof window !== "undefined";
  const hasProcess = typeof process !== "undefined" && Boolean(process.versions?.node);

  return {
    environment: hasWindow ? "Browser" : hasProcess ? "Node.js" : "Other",
    nodeVersion: hasProcess ? process.version : "N/A",
    hasGlobalThis: typeof globalThis === "object",
  };
}

console.log("Current runtime:", detectEnvironment());

// Safe pattern for Next.js / SSR utilities:
function getStoredTheme() {
  if (typeof window === "undefined") {
    return "light"; // Safe default during Server-Side Rendering (SSR)
  }
  return window.localStorage.getItem("theme") || "light";
}

console.log("Safe theme:", getStoredTheme());

/*
G. STEP-BY-STEP EXECUTION
1. `typeof window !== "undefined"` safely checks for Browser without crashing in Node.
2. `typeof process !== "undefined"` detects Node.js and reads `process.version`.
3. `getStoredTheme()` returns `"light"` cleanly in Node.js instead of crashing.

Expected Output:
Current runtime: { environment: 'Node.js', nodeVersion: 'v22.x.x', hasGlobalThis: true }
Safe theme: light
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Mistake: Writing `if (window)` instead of `if (typeof window !== "undefined")`—
//   reading an undeclared `window` throws `ReferenceError` in Node.js!

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Whenever writing shared utilities or Next.js components that run on both server and client.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. Name 3 Browser-only APIs: `document`, `window`, `localStorage` (not in Node).
// 2. Name 3 Node-only APIs: `fs` (file system), `path`, `process.env`.
// 3. What is `globalThis`? The standard unified global object across all JS runtimes.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Browser has DOM/storage; Node.js has `fs`/`process`/server APIs.
// - Use `typeof window !== "undefined"` before touching browser APIs in SSR/Next.js.
// - `globalThis` works in both environments.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. Why does `localStorage.getItem("token")` fail in a Next.js Server Component?
// 2. Which global object works identically in Chrome and Node.js? (`globalThis`)
