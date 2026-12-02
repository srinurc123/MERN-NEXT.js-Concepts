// ============================================================
// 1. CONCEPT NAME: Non-Blocking I/O, Blocking vs Non-Blocking, Sync vs Async
// ============================================================

/*
2. WHAT IS IT?
- **I/O (Input/Output)**: Talking to things outside RAM—files, network APIs, DBs.
- **Synchronous / Blocking**: Execution PAUSES and waits until the operation finishes.
- **Asynchronous / Non-Blocking**: Starts the operation and immediately moves on
  to the next line, handling the result later via callback/Promise.

3. WHY DO WE NEED IT?
Reading a 50MB file or waiting 200ms for an API synchronously freezes your entire
Node.js server so nobody else can connect until it finishes.

4. WHAT PROBLEM DOES IT SOLVE?
Prevents wasted idle CPU time while waiting on slow disks or networks.

5. SIMPLE REAL-LIFE ANALOGY
- Blocking/Sync: Standing still at the microwave staring for 3 minutes before doing anything else.
- Non-Blocking/Async: Pressing Start on the microwave, chopping veggies while it
  heats, and grabbing the food when it beeps.

6. BASIC SYNTAX
const fs = require("fs");
// Blocking:     const data = fs.readFileSync("file.txt", "utf8");
// Non-blocking: fs.readFile("file.txt", "utf8", (err, data) => { ... });
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("fs");

// Example 1 (Simple): Blocking vs Non-Blocking Timing Order
console.log("1. Start");

// Blocking sync call (reads current small file synchronously)
const selfBytes = fs.readFileSync(__filename, "utf8").length;
console.log("2. Sync read finished, chars:", selfBytes);

// Non-blocking async call (Node continues immediately to line 3!)
fs.readFile(__filename, "utf8", (err, content) => {
  if (err) return console.error(err);
  console.log("4. Async read finished, chars:", content.length);
});

console.log("3. This runs BEFORE async read finishes!");

// Example 2 (Real Node.js Usage): Async `fs/promises` in Server Handlers
async function readConfigAsync() {
  const data = await fs.promises.readFile(__filename, "utf8");
  console.log("5. Async/await read chars:", data.length);
}
readConfigAsync();

/*
8. LINE-BY-LINE EXPLANATION
- `fs.readFileSync` blocks line 3 until disk read finishes -> `"2."` prints before `"3."`.
- `fs.readFile` hands the read off to Libuv and returns immediately -> `"3."` prints
  before `"4."`!

9. EXPECTED OUTPUT
1. Start
2. Sync read finished, chars: <N>
3. This runs BEFORE async read finishes!
4. Async read finished, chars: <N>
5. Async/await read chars: <N>

10. HOW NODE.JS EXECUTES THIS
`readFileSync` halts V8 until OS returns file bytes. `readFile` delegates to Libuv's
thread pool so V8 continues running `"3."`.

11. COMMON MISTAKES
- Mistake: Using `fs.readFileSync` inside an HTTP request handler (`createServer`)—
  every user blocks every other user! (Sync methods are ONLY okay at app startup or tiny CLI scripts.)

12. WHEN TO USE IT IN REAL PROJECTS
- Use non-blocking async (`fs/promises`) in servers and live workflows.
- Use `*Sync` only once at startup (loading initial config before server listens) or in simple CLI scripts.

13. IMPORTANT INTERVIEW POINTS
1. Sync vs Async: Sequential completion vs deferred completion.
2. Blocking vs Non-blocking: Whether the current thread must wait idly for the operation.

14. QUICK REVISION NOTES
- Blocking stops the thread; Non-blocking lets Node serve other code immediately.
- Never use `*Sync` (`readFileSync`, `writeFileSync`) inside server request handlers.
- Prefer `fs/promises` + `async/await` for clean non-blocking code.

15. PRACTICE EXERCISES
1. Replace `readFileSync` above with `fs.promises.readFile` and observe the order.
2. Explain when `readFileSync` IS acceptable in a Node.js application.
*/
