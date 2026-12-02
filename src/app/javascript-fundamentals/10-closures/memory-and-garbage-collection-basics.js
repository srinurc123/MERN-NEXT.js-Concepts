// ============================================================
// A. CONCEPT NAME: Memory and Garbage Collection Basics
// ============================================================

/*
B. WHAT IS IT?
- Stack & Heap: JS stores primitives and references on the fast Stack, and objects,
  arrays, and functions in the flexible Heap.
- Garbage Collection (GC): JS automatically frees memory for objects that are no
  longer "reachable" from the root (global scope / active Call Stack) using the
  Mark-and-Sweep algorithm.

C. WHY DO WE NEED IT?
JS manages memory automatically, so you don't call `free()`. Still, if your code
accidentally keeps references alive (forgotten timers or listeners), GC cannot
clean them up—causing slow apps and browser/Node crashes (memory leaks).

D. REAL-LIFE EXAMPLE
Think of a hotel housekeeping team (Garbage Collector): if a guest checks out
(variable goes out of scope), the room is cleaned. If you accidentally leave a
"DO NOT DISTURB" sign on forever (an active `setInterval` or global variable),
the room is never freed.

E. SYNTAX
let user = { name: "Asha" }; // Allocated in Heap
user = null;                 // No reference left -> eligible for Garbage Collection
*/

// ============================================================
// F. EXAMPLES
// ============================================================

// Example 1 (Beginner): Reachability and Releasing References
function processTempData() {
  let bigReport = { rows: [1, 2, 3, 4] }; // Allocated in Heap
  console.log("Processing rows:", bigReport.rows.length);
  // When function returns, `bigReport` is unreachable -> GC frees it automatically
}
processTempData();

// Example 2 (Real-World): Preventing a Timer Memory Leak (Cleanup Pattern)
function startHeartbeat() {
  const largeCache = new Array(1000).fill("data");

  const timerId = setInterval(() => {
    // This callback holds a closure reference to `largeCache`!
    console.log("Heartbeat tick, cache size:", largeCache.length);
  }, 15);

  // ALWAYS provide and call a cleanup function (like React useEffect return)
  return function stop() {
    clearInterval(timerId);
    console.log("Timer cleared -> largeCache can now be garbage collected!");
  };
}

const stopHeartbeat = startHeartbeat();
setTimeout(stopHeartbeat, 25); // Cleans up quickly so script exits cleanly

/*
G. STEP-BY-STEP EXECUTION
1. `bigReport` lives only during `processTempData()` and becomes unreachable after return.
2. In `startHeartbeat()`, `setInterval` holds a reference to `largeCache` via closure.
3. As long as the interval runs, GC cannot free `largeCache`.
4. Calling `clearInterval(timerId)` releases the timer and makes `largeCache` reachable
   by nothing -> ready for GC.

Expected Output:
Processing rows: 4
Heartbeat tick, cache size: 1000
Timer cleared -> largeCache can now be garbage collected!
*/

// ============================================================
// H. COMMON MISTAKES
// ============================================================
// Common Memory Leaks in JS/React:
// 1. Forgetting `clearInterval` / `clearTimeout` on component unmount.
// 2. Adding `window.addEventListener("scroll", fn)` without `removeEventListener`.
// 3. Storing unbounded arrays/caches in global scope.

// ============================================================
// I. WHEN SHOULD I USE IT?
// ============================================================
// Always return cleanup functions in React `useEffect` (`clearInterval`,
// `removeEventListener`, `controller.abort()`) and cap in-memory caches.

// ============================================================
// J. IMPORTANT INTERVIEW POINTS
// ============================================================
// 1. How does JS GC decide what to delete? Reachability (Mark-and-Sweep), not just
//    reference counting (so circular references inside closed functions ARE freed!).
// 2. Name 3 common memory leaks in frontend apps: forgotten timers, unremoved event
//    listeners, accidental global variables / unbounded caches.

// ============================================================
// K. QUICK REVISION
// ============================================================
// - Primitives/references -> Stack; Objects/functions -> Heap.
// - GC uses Mark-and-Sweep from roots to free unreachable memory.
// - Always clean up timers, listeners, and subscriptions.

// ============================================================
// L. PRACTICE QUESTIONS
// ============================================================
// 1. If `a.ref = b; b.ref = a;` inside a function that finishes, does GC leak them?
//    (Answer: No! Neither is reachable from root, so Mark-and-Sweep frees both.)
// 2. How do you prevent a `setInterval` leak in a React `useEffect`?
