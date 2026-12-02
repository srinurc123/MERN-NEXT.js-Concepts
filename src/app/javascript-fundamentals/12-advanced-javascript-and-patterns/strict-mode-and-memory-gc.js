// ============================================================
// A. CONCEPT NAME: Strict Mode ("use strict") & Memory Management / GC
// ============================================================

/*
// ============================================================
// B. WHAT IS IT?
// ============================================================
1. **Strict Mode (`"use strict";`)**: Opt-in restricted JS mode that turns silent
   sloppy mistakes into loud errors (`ReferenceError`, `TypeError`). ES Modules
   and `class` bodies automatically run in strict mode!
2. **Garbage Collection (GC)**: JS automatically frees memory for objects no longer
   reachable from the root (`globalThis` / Call Stack) using the **Mark-and-Sweep**
   algorithm.
3. **Memory Leak**: Memory you no longer need that GC CANNOT free because something
   still holds a reference to it!
*/

/*
// ============================================================
// C. WHY DO WE NEED IT?
// ============================================================
- Strict mode catches accidental global variables, duplicate parameter names, and
  unsafe `this` (`undefined` instead of `globalThis`) before they cause bugs.
- Knowing GC & memory leaks keeps long-running Node.js APIs and React SPAs fast
  (no crashing from forgotten `setInterval`, event listeners, or unbounded caches).
*/

/*
// ============================================================
// D. UNDERSTAND IT WITH A REAL-LIFE EXAMPLE
// ============================================================
- **Mark-and-Sweep GC** = Cleaning an office: start from the reception desk (root),
  follow every string connected to active desks (mark reachable), and throw out
  everything NOT connected to any string (sweep unreachable!).
- **Memory Leak** = Leaving a forgotten sticky-note cable (`setInterval` / unremoved
  event listener) tied to an old desk — the cleaner thinks it's still in use!
*/

/*
// ============================================================
// E. SYNTAX
// ============================================================
"use strict"; // top of file OR top of a function

// Preventing common leaks in React / Node:
const id = setInterval(poll, 5000);
clearInterval(id); // ALWAYS clean up timers & listeners!
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Simple): Strict mode catching silent bugs
function sloppyVsStrict() {
  "use strict";
  // 1. Accidental global throws ReferenceError in strict mode:
  try {
    undeclaredVar = 42;
  } catch (err) {
    console.log("Strict accidental global:", err.name, "-", err.message);
  }

  // 2. `this` in a standalone function call is `undefined` (not `globalThis`)
  function showThis() {
    return this;
  }
  console.log("Strict standalone `this`:", showThis()); // undefined

  // 3. Writing to a read-only / frozen property throws TypeError loudly
  const frozen = Object.freeze({ x: 1 });
  try {
    frozen.x = 99;
  } catch (err) {
    console.log("Strict frozen write:", err.name, "-", err.message);
  }
}

console.log("--- Example 1 ---");
sloppyVsStrict();

// Example 2 (Practical): Memory leak via unbounded cache vs bounded/WeakMap fix
console.log("\n--- Example 2: Avoiding Memory Leaks ---");
function createBoundedCache(maxSize = 2) {
  const cache = new Map();
  return {
    set(k, v) {
      if (cache.size >= maxSize) {
        const oldestKey = cache.keys().next().value; // evict oldest!
        cache.delete(oldestKey);
      }
      cache.set(k, v);
    },
    keys: () => [...cache.keys()],
  };
}

const cache = createBoundedCache(2);
cache.set("a", 1);
cache.set("b", 2);
cache.set("c", 3); // evicts "a" so memory stays bounded!
console.log("Bounded cache keys:", cache.keys()); // ["b", "c"]

/*
// ============================================================
// G. STEP-BY-STEP EXECUTION (Example 1)
// ============================================================
1. `"use strict";` enables strict mode inside `sloppyVsStrict`.
2. `undeclaredVar = 42` throws `ReferenceError` instead of creating `globalThis.undeclaredVar`.
3. `showThis()` is called without an object -> `this` is `undefined` (safer than leaking `window`/`global`).
4. `frozen.x = 99` throws `TypeError` instead of silently failing.

Expected Output:
--- Example 1 ---
Strict accidental global: ReferenceError - undeclaredVar is not defined
Strict standalone `this`: undefined
Strict frozen write: TypeError - Cannot assign to read only property 'x' of object '#<Object>'

--- Example 2: Avoiding Memory Leaks ---
Bounded cache keys: [ 'b', 'c' ]
*/

// ============================================================
// H. COMMON MISTAKES (Top 4 JS Memory Leaks)
// ============================================================
// 1. Forgotten `setInterval` or `addEventListener` without `clearInterval` / `removeEventListener`.
// 2. Detached DOM nodes: removing an element from DOM while a JS variable/closure still holds it.
// 3. Unbounded global arrays/Maps caching every request without eviction (LRU/TTL).
// 4. Putting `"use strict";` AFTER code lines in a script -> ignored! Must be the FIRST statement.

/*
// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
- ES Modules (`import`/`export`) and `class` are ALREADY strict by default. Add `"use strict";`
  at the top of CommonJS `.js` files.
- Always pair `addEventListener` / `setInterval` with cleanup (`useEffect(() => () => cleanup, [])`).
*/

/*
// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
1. What changes in Strict Mode?
   No accidental globals, standalone `this === undefined`, frozen property writes throw `TypeError`,
   duplicate param names throw `SyntaxError`, `with` is forbidden, `delete` on variables throws.
2. How does JS Garbage Collection work?
   **Mark-and-Sweep** (reachability from roots like `globalThis`, stack frames, closures),
   NOT simple reference counting (which failed on circular references like `a.b = b; b.a = a`).
3. How do `WeakMap` / `WeakSet` help GC? Weak references don't stop GC from collecting unused object keys.
*/

/*
// ============================================================
// K. QUICK REVISION
// ============================================================
- `"use strict";` turns silent JS bugs into explicit errors (auto-enabled in ESM & `class`).
- GC uses **Mark-and-Sweep**: unreachable objects get freed automatically.
- Top memory leaks: uncleaned timers/listeners, detached DOM refs, unbounded caches.
*/

/*
// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
Q1. What does `(function () { "use strict"; return this; })()` return vs without `"use strict"`?
    Hint: `undefined` in strict mode; `globalThis` (`window`/`global`) in sloppy mode.

Q2. Two objects reference each other (`a.ref = b; b.ref = a;`), and nothing else points to them.
    Does modern JS GC collect them?
    Hint: Yes! Mark-and-Sweep checks reachability from root, so isolated cycles are collected.
*/
