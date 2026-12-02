// ============================================================
// 1. CONCEPT NAME: `process.nextTick()` Explained
// ============================================================

/*
2. WHAT IS IT?
`process.nextTick(callback)` schedules `callback` in Node's highest-priority
**nextTick Queue**, which runs IMMEDIATELY after the current synchronous operation
finishes—BEFORE Promise microtasks and BEFORE the Event Loop continues to Timers or I/O!

3. WHY DO WE NEED IT?
Mainly for library/module authors who want a callback or event to fire asynchronously
AFTER the caller finishes setting up listeners, yet BEFORE any I/O or timers run.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents subtle "Zalgo" bugs where an API sometimes runs a callback synchronously
and sometimes asynchronously, and prevents missing events emitted in constructors.

5. SIMPLE REAL-LIFE ANALOGY
Handing a note directly to the boss as soon as they finish their current sentence—
ahead of every other inbox (`Promise`, `setTimeout`, I/O).

6. BASIC SYNTAX
process.nextTick(() => {
  console.log("Runs before Promises and before Event Loop I/O/timers!");
});
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Guaranteed Execution Order
console.log("1. Sync start");
setTimeout(() => console.log("4. setTimeout"), 0);
Promise.resolve().then(() => console.log("3. Promise.then"));
process.nextTick(() => console.log("2. process.nextTick"));
console.log("1b. Sync end");

// Example 2 (Real Node.js Usage): Keeping a Callback API Consistently Asynchronous
const cache = new Map([["user:1", { name: "Asha" }]]);

function getUserConsistent(id, cb) {
  if (cache.has(id)) {
    // BAD: Calling `cb(null, cache.get(id))` synchronously breaks callers expecting async order!
    // GOOD: Defer with `process.nextTick` so callback is ALWAYS async!
    return process.nextTick(() => cb(null, cache.get(id)));
  }
  setTimeout(() => cb(null, { name: "Fetched" }), 10);
}

let status = "before";
getUserConsistent("user:1", (err, user) => {
  console.log("5. Callback sees status =", status, "| user =", user); // Sees "after"!
});
status = "after";

/*
8. LINE-BY-LINE EXPLANATION
- `process.nextTick` logs `"2."` after `"1b. Sync end"` and before `"3. Promise.then"`.
- In `getUserConsistent`, `status = "after"` executes BEFORE the callback runs,
  guaranteeing consistent async behavior whether cached or not!

9. EXPECTED OUTPUT
1. Sync start
1b. Sync end
2. process.nextTick
3. Promise.then
5. Callback sees status = after | user = { name: 'Asha' }
4. setTimeout

10. HOW NODE.JS EXECUTES THIS
After V8 empties the Call Stack, Node drains `nextTickQueue` completely before
V8 drains Promise microtasks or Libuv advances the Event Loop.

11. COMMON MISTAKES
- Mistake: Calling `process.nextTick` recursively in a loop -> starves I/O and
  timers forever! (Node recommends `setImmediate` for general deferral.)

12. WHEN TO USE IT IN REAL PROJECTS
Use `setImmediate` or `queueMicrotask` in most application code; reserve
`process.nextTick` only when you specifically need pre-I/O post-constructor setup.

13. IMPORTANT INTERVIEW POINTS
1. Why can recursive `process.nextTick()` freeze a Node server? Because Node drains
   the entire `nextTickQueue` before allowing the Event Loop to poll new I/O!
2. Priority order: `process.nextTick` -> `Promise.then` -> `setTimeout` / `setImmediate`.

14. QUICK REVISION NOTES
- `process.nextTick` runs right after the current JS operation, ahead of Promises & I/O.
- Useful to keep cached callbacks consistently asynchronous.
- Never recurse infinitely with `process.nextTick`—use `setImmediate` instead.

15. PRACTICE EXERCISES
1. Remove `process.nextTick` in Example 2 temporarily and observe `status` becomes `"before"`.
2. Compare `queueMicrotask` vs `process.nextTick` order in Node.
*/
