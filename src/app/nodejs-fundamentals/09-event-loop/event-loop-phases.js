// ============================================================
// 1. CONCEPT NAME: Node.js Event Loop Phases (Simple English)
// ============================================================

/*
2. WHAT IS IT?
On every tick, the Node.js Event Loop walks through 6 official Libuv phases
(with phase 3 Idle/Prepare used internally, leaving 5 developer-facing phases;
draining `process.nextTick` and `Promise` microtasks between phases!):
1. **Timers Phase**: Runs callbacks from `setTimeout()` and `setInterval()` whose time has expired.
2. **Pending Callbacks Phase**: Runs deferred OS/system error callbacks (like TCP errors).
3. **Idle, Prepare** *(internal Libuv housekeeping phase)*.
4. **Poll Phase**: Waits for & runs incoming I/O callbacks (`fs.readFile`, HTTP requests).
5. **Check Phase**: Runs `setImmediate()` callbacks immediately after Poll!
6. **Close Callbacks Phase**: Runs cleanup close events (e.g. `socket.on("close")`).

3. WHY DO WE NEED IT?
Understanding Poll -> Check -> Timers explains why `setImmediate` beats `setTimeout(..., 0)`
inside an I/O callback!

4. WHAT PROBLEM DOES IT SOLVE?
Gives predictable scheduling across timers, disk/network I/O, and cleanup events.

5. SIMPLE REAL-LIFE ANALOGY
A post-office route with 5 stops in a loop:
1. Check scheduled alarms (`Timers`) -> 2. System notices (`Pending`) ->
3. Deliver/collect new mail (`Poll`) -> 4. Immediate post-mail tasks (`Check`) ->
5. Lock closed boxes (`Close`) -> repeat! (And check VIP desk `nextTick/Promise` between stops!)

6. BASIC SYNTAX
// Inside Poll phase (an I/O callback):
fs.readFile(__filename, () => {
  setTimeout(() => console.log("2. Timers phase (next loop)"), 0);
  setImmediate(() => console.log("1. Check phase (right after Poll!)"));
});
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const EventEmitter = require("node:events");

// Example 1 (Simple): Poll Phase -> Check (`setImmediate`) -> Timers (`setTimeout`)
fs.readFile(__filename, () => {
  console.log("1. Inside Poll Phase (fs.readFile callback)");

  setTimeout(() => {
    console.log("3. Timers Phase (setTimeout 0)");
  }, 0);

  setImmediate(() => {
    console.log("2. Check Phase (setImmediate runs right after Poll!)");
  });
});

// Example 2 (Real Node.js Usage): Close Callbacks Phase
const emitter = new EventEmitter();
emitter.on("close", () => console.log("4. Close event handled cleanly"));
setTimeout(() => emitter.emit("close"), 10);

/*
8. LINE-BY-LINE EXPLANATION
- `fs.readFile` callback executes in the **Poll Phase**.
- Inside Poll, it schedules both `setTimeout(..., 0)` (Timers Phase) and `setImmediate` (Check Phase).
- Because Check Phase comes right AFTER Poll, `setImmediate` ALWAYS runs before
  `setTimeout(..., 0)` (which has to wait for the next loop's Timers Phase)!

9. EXPECTED OUTPUT
1. Inside Poll Phase (fs.readFile callback)
2. Check Phase (setImmediate runs right after Poll!)
3. Timers Phase (setTimeout 0)
4. Close event handled cleanly

10. HOW NODE.JS EXECUTES THIS
Poll finishes -> moves directly to Check (`setImmediate`) -> Close -> loops back
to Timers (`setTimeout`).

11. COMMON MISTAKES
- Mistake: Trying to memorize C-level Libuv internals instead of the practical
  Poll -> Check (`setImmediate`) -> Timers (`setTimeout`) relationship!

12. WHEN TO USE IT IN REAL PROJECTS
Use `setImmediate` inside I/O handlers when you want work to run right after the
current I/O phase without waiting for timer overhead.

13. IMPORTANT INTERVIEW POINTS
1. List the main Node.js Event Loop phases in order:
   Timers -> Pending Callbacks -> (Idle/Prepare) -> Poll -> Check (`setImmediate`) -> Close Callbacks.
2. Inside an `fs.readFile` callback, which runs first: `setTimeout(fn, 0)` or `setImmediate(fn)`?
   **`setImmediate`**, always! Because Poll is followed directly by Check!

14. QUICK REVISION NOTES
- 5 key phases: Timers -> Pending -> Poll (I/O) -> Check (`setImmediate`) -> Close.
- Microtasks (`nextTick` & `Promise`) drain between phases.
- Inside I/O callbacks, `setImmediate` ALWAYS runs before `setTimeout(..., 0)`.

15. PRACTICE EXERCISES
1. Wrap the `fs.readFile` test with a `Promise.resolve().then(...)` inside Poll and see it run even before `setImmediate`!
2. Name which phase handles `http` requests (Poll) and `setInterval` (Timers).
*/
