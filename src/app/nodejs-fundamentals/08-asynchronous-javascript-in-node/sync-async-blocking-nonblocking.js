// ============================================================
// 1. CONCEPT NAME: Sync vs Async & Blocking vs Non-Blocking in Node.js
// ============================================================

/*
2. WHAT IS IT?
- **Synchronous / Blocking**: Each line waits for the previous operation to
  complete before running (`fs.readFileSync`, CPU loops).
- **Asynchronous / Non-Blocking**: Slow I/O starts in the background (Libuv/OS)
  and Node immediately continues serving other code (`fs.promises.readFile`, timers).

3. WHY DO WE NEED IT?
Node.js executes JavaScript on a single thread. Blocking calls pause EVERY user
connected to your server; non-blocking calls keep concurrency high.

4. WHAT PROBLEM DOES IT SOLVE?
Allows one Node.js server to handle thousands of simultaneous I/O requests.

5. SIMPLE REAL-LIFE ANALOGY
- Blocking: Cashier stands waiting 5 minutes for your coffee to brew before taking
  the next customer's order.
- Non-Blocking: Cashier hands you a buzzer, serves the next 10 customers, and
  delivers your coffee when ready.

6. BASIC SYNTAX
const fs = require("node:fs");
// Blocking:     const data = fs.readFileSync(path, "utf8");
// Non-blocking: fs.promises.readFile(path, "utf8").then(...);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");

// Example 1 (Simple): Non-Blocking Timer + Sync Execution Order
console.log("1. Request #1 arrived");
setTimeout(() => console.log("4. Timer #1 finished (non-blocking)"), 15);
console.log("2. Request #2 arrived immediately without waiting!");

// Example 2 (Real Node.js Usage): Non-Blocking File Read While Other Code Runs
async function checkSelfFile() {
  const content = await fsp.readFile(__filename, "utf8");
  console.log("5. Non-blocking file read lines:", content.split("\n").length);
}
checkSelfFile();
console.log("3. Server still responsive while reading file!");

/*
8. LINE-BY-LINE EXPLANATION
- Logs `1`, schedules 15ms timer, logs `2`.
- Calls `checkSelfFile()`, which starts `fsp.readFile` and yields back so `3` logs immediately.
- Once disk read & timer finish, `5` and `4` log via the Event Loop.

9. EXPECTED OUTPUT
1. Request #1 arrived
2. Request #2 arrived immediately without waiting!
3. Server still responsive while reading file!
5. Non-blocking file read lines: <N>
4. Timer #1 finished (non-blocking)

10. HOW NODE.JS EXECUTES THIS
V8 runs `1 -> 2 -> checkSelfFile() start -> 3` synchronously, while Libuv handles
both the file read and timer asynchronously.

11. COMMON MISTAKES
- Mistake: Writing `fs.readFileSync()` inside an HTTP route handler—stalls the server!

12. WHEN TO USE IT IN REAL PROJECTS
Use non-blocking async APIs for all runtime I/O; reserve `*Sync` for startup boot
scripts or quick local CLIs.

13. IMPORTANT INTERVIEW POINTS
1. Blocking vs Non-blocking: Whether the JS thread must wait idle before moving on.
2. Why is non-blocking I/O crucial in Node? Node runs JS on 1 thread—blocking it
   freezes all concurrent connections.

14. QUICK REVISION NOTES
- Non-blocking I/O lets Node stay fast with 1 JS thread.
- Synchronous `*Sync` methods block the entire event loop.
- Always prefer `fs/promises` + `async/await` in live apps.

15. PRACTICE EXERCISES
1. Add a second `setTimeout(..., 5)` and observe it finishing before the 15ms timer.
2. Explain what happens to 100 waiting HTTP users if 1 route calls `readFileSync` on a 500MB file.
*/
