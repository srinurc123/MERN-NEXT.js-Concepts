// ============================================================
// 1. CONCEPT NAME: Node.js Timers (`setTimeout`, `setInterval`, `setImmediate`, `timers/promises`)
// ============================================================

/*
2. WHAT IS IT?
Node.js provides global timer functions (plus `node:timers/promises` for clean `await`):
- `setTimeout(fn, ms)`: Runs `fn` once after at least `ms` milliseconds.
- `setInterval(fn, ms)`: Repeats `fn` every `ms` until `clearInterval(id)`.
- `setImmediate(fn)`: Node-specific! Runs `fn` in the Event Loop's **Check phase**
  right after the current I/O Poll phase finishes.
- `timers/promises`: Lets you write `await setTimeout(500)` cleanly!

3. WHY DO WE NEED IT?
For retry delays, polling, request timeouts, and deferring non-urgent work so
other I/O stays responsive.

4. WHAT PROBLEM DOES IT SOLVE?
Schedules delayed or repeating work without blocking the single JS thread.

5. SIMPLE REAL-LIFE ANALOGY
- `setTimeout`: Alarm for 10 minutes later.
- `setImmediate`: "Right after I finish checking incoming mail (`poll` phase), do this."

6. BASIC SYNTAX
const { setTimeout: delay } = require("node:timers/promises");
await delay(50);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const { setTimeout: delay } = require("node:timers/promises");

// Example 1 (Simple): `setTimeout`, `setInterval` + Cleanup, and `setImmediate`
let ticks = 0;
const intervalId = setInterval(() => {
  ticks += 1;
  console.log("Interval tick:", ticks);
  if (ticks === 2) clearInterval(intervalId);
}, 10);

setImmediate(() => {
  console.log("setImmediate ran!");
});

// Example 2 (Real Node.js Usage): Clean `async/await` Retry Delay with `timers/promises`
async function retryOperation(fn, retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt === retries) throw err;
      console.log(`Attempt ${attempt} failed (${err.message}), waiting 15ms...`);
      await delay(15); // Non-blocking pause using `node:timers/promises`!
    }
  }
}

retryOperation(async (attempt) => {
  if (attempt === 1) throw new Error("Temporary glitch");
  return "Succeeded on attempt 2!";
}).then(console.log);

/*
8. LINE-BY-LINE EXPLANATION
- `clearInterval(intervalId)` stops the interval after 2 ticks so Node can exit cleanly.
- `require("node:timers/promises").setTimeout` (aliased `delay`) returns a Promise,
  making retry backoff loops super readable with `await delay(15)`.

9. EXPECTED OUTPUT
setImmediate ran!
Attempt 1 failed (Temporary glitch), waiting 15ms...
Interval tick: 1
Interval tick: 2
Succeeded on attempt 2!

10. HOW NODE.JS EXECUTES THIS
Timers are managed by Libuv and execute in the Event Loop's Timers phase (`setTimeout`/
`setInterval`) or Check phase (`setImmediate`).

11. COMMON MISTAKES
- Mistake 1: Forgetting `clearInterval(id)`—keeps the Node process alive forever!
- Mistake 2: Using a `while (Date.now() < end)` busy-wait loop instead of `await delay(ms)`
  (busy-waiting freezes the entire Node server!).

12. WHEN TO USE IT IN REAL PROJECTS
Use `node:timers/promises` for async backoff/delays; always store and clear timer
IDs during graceful shutdown.

13. IMPORTANT INTERVIEW POINTS
1. `setTimeout(fn, 0)` vs `setImmediate(fn)`: Outside I/O, order can vary; **inside**
   an I/O callback (`fs.readFile`), `setImmediate` ALWAYS runs BEFORE `setTimeout(..., 0)`!
2. How do you sleep cleanly for 1 second in modern Node without blocking?
   `await require("node:timers/promises").setTimeout(1000)`.

14. QUICK REVISION NOTES
- Always clear intervals/timeouts when done.
- `setImmediate` runs in the Event Loop Check phase right after I/O polling.
- Prefer `node:timers/promises` for clean `await` delays.

15. PRACTICE EXERCISES
1. Write a `sleep(ms)` helper using `node:timers/promises`.
2. Schedule `setTimeout(fn, 0)` and `setImmediate(fn)` inside `fs.readFile` and check order.
*/
