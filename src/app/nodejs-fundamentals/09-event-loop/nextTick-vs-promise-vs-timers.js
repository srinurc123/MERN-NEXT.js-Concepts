// ============================================================
// 1. CONCEPT NAME: `process.nextTick()` vs `Promise` vs `setTimeout` vs `setImmediate`
// ============================================================

/*
2. WHAT IS IT?
Comparing the 4 most-tested async schedulers in Node.js interviews:
1. `process.nextTick(fn)`: Highest-priority microtask—runs immediately after the
   current operation BEFORE Promises and BEFORE the Event Loop moves on.
2. `Promise.then(fn)` / `queueMicrotask(fn)`: Microtask—runs right after `nextTick`
   queue is empty, BEFORE Event Loop phases.
3. `setTimeout(fn, 0)`: Timers phase (minimum ~1ms wait).
4. `setImmediate(fn)`: Check phase (right after Poll/I/O).

3. WHY DO WE NEED IT?
Knowing their exact priority prevents subtle ordering bugs and answers the #1
most asked Node.js interview question!

4. WHAT PROBLEM DOES IT SOLVE?
Lets library authors emit setup events (`nextTick`) before user code misses them,
or defer heavy chunks (`setImmediate`) so I/O isn't starved.

5. SIMPLE REAL-LIFE ANALOGY
Priority boarding at an airport:
1. Crew (`Sync code`) -> 2. Captain's urgent note (`nextTick`) ->
3. First Class (`Promise`) -> 4. Scheduled Timers / Check (`setTimeout` / `setImmediate`).

6. BASIC SYNTAX
process.nextTick(() => console.log("1st microtask"));
Promise.resolve().then(() => console.log("2nd microtask"));
setTimeout(() => console.log("Timer"), 0);
setImmediate(() => console.log("Check"));
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const EventEmitter = require("node:events");

// Example 1 (Simple): Direct Priority Comparison
Promise.resolve().then(() => console.log("2. Promise.then"));
process.nextTick(() => console.log("1. process.nextTick (beats Promise!)"));

// Example 2 (Real Node.js Usage): Why Library Authors Use `process.nextTick()` in Constructors
class ConfigLoader extends EventEmitter {
  constructor() {
    super();
    // Without nextTick, `.emit("ready")` in constructor would fire BEFORE the caller
    // even attaches `.on("ready", ...)` on the next line!
    process.nextTick(() => {
      this.emit("ready", { env: "development" });
    });
  }
}

const loader = new ConfigLoader();
loader.on("ready", (cfg) => {
  console.log("3. Received 'ready' even though .on() was attached AFTER new ConfigLoader():", cfg);
});

/*
8. LINE-BY-LINE EXPLANATION
- `process.nextTick` runs BEFORE `Promise.resolve().then()`.
- In `ConfigLoader`, `new ConfigLoader()` returns first, `loader.on("ready", ...)`
  registers on the very next line, and THEN `nextTick` runs and emits `"ready"`!

9. EXPECTED OUTPUT
1. process.nextTick (beats Promise!)
2. Promise.then
3. Received 'ready' even though .on() was attached AFTER new ConfigLoader(): { env: 'development' }

10. HOW NODE.JS EXECUTES THIS
Node maintains a separate `nextTickQueue` checked immediately at the end of every
JS turn, strictly ahead of V8's Promise microtask queue.

11. COMMON MISTAKES
- Mistake: Recursive `process.nextTick(loop)`! Because `nextTick` runs BEFORE the
  Event Loop can poll I/O or timers, recursive `nextTick` **starves I/O completely**!
  Use `setImmediate` for recursive async chunking so I/O can breathe!

12. WHEN TO USE IT IN REAL PROJECTS
- `setImmediate` (or `timers/promises`): Deferring work safely without starving I/O.
- `process.nextTick`: Only when an API MUST guarantee execution before I/O & timers
  (like emitting an event after constructor returns).

13. IMPORTANT INTERVIEW POINTS
1. `process.nextTick` vs `Promise.then`: `nextTick` has higher priority and drains
   completely BEFORE `Promise.then` microtasks!
2. `process.nextTick` vs `setImmediate`: `nextTick` fires BEFORE the Event Loop
   continues (can starve I/O if recursive); `setImmediate` fires in Check phase AFTER I/O.

14. QUICK REVISION NOTES
- Priority: Sync -> `process.nextTick` -> `Promise.then` -> Event Loop phases.
- Never recurse infinitely with `process.nextTick` (use `setImmediate` instead).
- At top level (outside I/O), `setTimeout(fn, 0)` vs `setImmediate(fn)` order is non-deterministic!

15. PRACTICE EXERCISES
1. Run `setTimeout(() => console.log("T"), 0); setImmediate(() => console.log("I"));`
   at top level vs inside `fs.readFile` and note the difference.
2. Explain why `loader.on("ready")` in Example 2 didn't miss the event.
*/
