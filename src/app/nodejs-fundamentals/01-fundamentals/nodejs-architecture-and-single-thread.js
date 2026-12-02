// ============================================================
// 1. CONCEPT NAME: Node.js Architecture & Single-Threaded Execution
// ============================================================

/*
2. WHAT IS IT?
Node.js uses a **Single-Threaded Event Loop Architecture**:
1. Client requests arrive in the Event Queue.
2. One main JS thread (Call Stack) picks up requests one by one.
3. Fast JS work runs right away; slow I/O (DB/file/network) is delegated to the
   OS or Libuv Thread Pool with a callback.
4. When I/O completes, the Event Loop sends the callback back to run on the main thread.

3. WHY DO WE NEED IT?
Traditional servers spawn a brand-new OS thread per user (eating lots of RAM).
Node's single-threaded model serves thousands of concurrent users with tiny memory!

4. WHAT PROBLEM DOES IT SOLVE?
Avoids expensive thread-creation overhead and race-condition locks for I/O-heavy apps.

5. SIMPLE REAL-LIFE ANALOGY
One super-fast waiter (single JS thread) takes orders from 50 tables, passes slow
cooking to the kitchen (Libuv/OS), and delivers plates as each dish finishes—instead
of hiring 50 waiters standing idle waiting for food to cook!

6. BASIC SYNTAX
// Fast non-blocking flow: accept request -> start async I/O -> serve next user!
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================

// Example 1 (Simple): Proving One Main Thread Runs One Sync Task at a Time
console.log("Request A: Start");
console.log("Request A: End");
console.log("Request B: Start (waited for A's sync code)");

// Example 2 (Real Node.js Usage): Serving Concurrent Requests Without Blocking
function handleIncomingRequest(reqId, delayMs) {
  console.log(`[${reqId}] Received on main thread`);
  // Non-blocking async I/O simulation (e.g., reading DB or file)
  setTimeout(() => {
    console.log(`[${reqId}] Async I/O done -> sent response`);
  }, delayMs);
}

handleIncomingRequest("User-1", 25); // Slow DB call
handleIncomingRequest("User-2", 5);  // Fast DB call!

/*
8. LINE-BY-LINE EXPLANATION
- Both `"User-1"` and `"User-2"` enter the single thread immediately.
- `"User-1"` doesn't block `"User-2"`—`"User-2"` finishes its 5ms task and responds first!

9. EXPECTED OUTPUT
Request A: Start
Request A: End
Request B: Start (waited for A's sync code)
[User-1] Received on main thread
[User-2] Received on main thread
[User-2] Async I/O done -> sent response
[User-1] Async I/O done -> sent response

10. HOW NODE.JS EXECUTES THIS
V8 processes `handleIncomingRequest("User-1")` and registers its 25ms timer in Libuv,
then immediately handles `"User-2"` without waiting.

11. COMMON MISTAKES
- Mistake: Putting heavy CPU loops (`for (let i = 0; i < 1e9; i++)`) in an API
  handler—that freezes the SINGLE main thread for EVERY connected user!

12. WHEN TO USE IT IN REAL PROJECTS
Great for API gateways, chat apps, streaming, and CRUD services; keep CPU work small.

13. IMPORTANT INTERVIEW POINTS
1. If Node.js is single-threaded, how does it handle concurrent users?
   It never waits idly on I/O—Libuv/OS handle I/O concurrently while the single JS
   thread stays free to accept new requests.
2. What is the #1 weakness of single-threaded Node.js? CPU-intensive tasks block all users.

14. QUICK REVISION NOTES
- One main JS thread handles JS execution; Libuv/OS handle async I/O.
- Low memory footprint compared to one-thread-per-request servers.
- Never block the main thread with heavy synchronous CPU loops.

15. PRACTICE EXERCISES
1. Add `"User-3"` with `0ms` delay above and verify which user responds first.
2. Explain in 2 sentences why 1,000 idle HTTP connections barely use any CPU in Node.
*/
