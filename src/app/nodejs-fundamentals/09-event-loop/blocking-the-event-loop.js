// ============================================================
// 1. CONCEPT NAME: Blocking the Event Loop & CPU-Heavy Tasks
// ============================================================

/*
2. WHAT IS IT?
Because JavaScript runs on ONE thread in Node.js, any long synchronous task
(huge `for` loops, `JSON.parse` on a 100MB string, `readFileSync`, complex regex)
**blocks the Event Loop**—preventing ALL timers, file callbacks, and HTTP
requests from running until it finishes!

3. WHY DO WE NEED IT?
One blocked route handler can take down response times for EVERY user on your server!

4. WHAT PROBLEM DOES IT SOLVE?
Helps you spot Event Loop bottlenecks and keep latency low (under a few milliseconds).

5. SIMPLE REAL-LIFE ANALOGY
One highway toll booth (single thread): if one truck stops for 5 minutes to count
1 million coins synchronously, ALL 500 cars behind it are stuck!

6. BASIC SYNTAX
// BAD:  for (let i = 0; i < 1e9; i++) {} -> blocks Event Loop!
// GOOD: Break CPU chunks with `setImmediate` (or offload heavy CPU work / use Streams).
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Measuring Event Loop Lag Caused by Sync CPU Work
const scheduledAt = Date.now();
setTimeout(() => {
  const delayMs = Date.now() - scheduledAt;
  console.log(`1. Timer (requested 10ms) actually fired after ${delayMs}ms!`);
}, 10);

// Simulate brief 40ms blocking CPU work (intentionally small so demo runs fast!)
const blockUntil = Date.now() + 40;
while (Date.now() < blockUntil) {
  // Blocking the single JS thread!
}

// Example 2 (Real Node.js Usage): Chunking Work with `setImmediate` So Other Tasks Run!
function processItemsWithoutBlocking(total, batchSize, onDone) {
  let processed = 0;

  function nextChunk() {
    const end = Math.min(processed + batchSize, total);
    for (let i = processed; i < end; i++) {
      // Simulate lightweight per-item work
    }
    processed = end;
    if (processed < total) {
      // Yield back to the Event Loop so timers/HTTP requests can run between chunks!
      setImmediate(nextChunk);
    } else {
      onDone(processed);
    }
  }

  nextChunk();
}

processItemsWithoutBlocking(1000, 250, (count) => {
  console.log(`2. Processed ${count} items in non-blocking chunks!`);
});

/*
8. LINE-BY-LINE EXPLANATION
- The `while (Date.now() < blockUntil)` loop freezes the Call Stack for 40ms,
  so even though `setTimeout` asked for `10ms`, it cannot run until `~40ms`!
- `processItemsWithoutBlocking` processes 250 items per tick and yields via `setImmediate`,
  keeping the Event Loop responsive between chunks.

9. EXPECTED OUTPUT
1. Timer (requested 10ms) actually fired after ~40ms!
2. Processed 1000 items in non-blocking chunks!

10. HOW NODE.JS EXECUTES THIS
While V8 is stuck inside a synchronous loop, the Event Loop cannot enter the
Timers or Poll phase at all.

11. COMMON MISTAKES
- Mistake 1: Running `JSON.stringify` / `JSON.parse` on huge multi-MB payloads on
  every request, or using `bcrypt.hashSync` / `fs.readFileSync` inside HTTP routes!
- Mistake 2: Vulnerable ReDoS regexes (catastrophic backtracking) that freeze CPU.

12. WHEN TO USE IT IN REAL PROJECTS
- Always use async APIs (`fs/promises`, async `crypto.scrypt`, Streams for large files).
- Break large array batches with `setImmediate` or `await setTimeout(0)`.

13. IMPORTANT INTERVIEW POINTS
1. Why do CPU-heavy tasks hurt Node.js more than I/O-heavy tasks?
   I/O is offloaded to OS/Libuv without blocking JS; CPU work runs directly on
   the single JS thread, blocking ALL other requests!
2. Name 3 common Event Loop blockers: `*Sync` file calls, massive `JSON.parse`,
   sync crypto/hashing, and huge synchronous loops.

14. QUICK REVISION NOTES
- Never block the single JS thread with `*Sync` APIs or huge loops in servers.
- Blocking delays timers, promises, AND all incoming HTTP requests.
- Use Streams for large files and async APIs for I/O/crypto.

15. PRACTICE EXERCISES
1. Write a helper `measureEventLoopLag()` using `Date.now()` + `setTimeout(..., 10)`.
2. List 3 synchronous functions in Node.js that should NEVER be inside an HTTP route.
*/
