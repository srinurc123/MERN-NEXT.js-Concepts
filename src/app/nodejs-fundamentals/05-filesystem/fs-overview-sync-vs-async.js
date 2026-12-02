// ============================================================
// 1. CONCEPT NAME: `fs` Module Overview (Sync vs Callback vs `fs/promises`)
// ============================================================

/*
2. WHAT IS IT?
`node:fs` (File System) is Node's built-in module for reading, writing, deleting,
and managing files and folders. Every operation comes in 3 styles:
1. **Promise-based (`fs/promises`)** -> Modern standard (`await fs.readFile(...)`).
2. **Callback-based (`fs.readFile(..., cb)`)** -> Classic non-blocking style.
3. **Synchronous (`fs.readFileSync(...)`)** -> Blocks the thread until complete.

3. WHY DO WE NEED IT?
Servers and CLI tools constantly read configs, save logs, manage uploads, and
load templates from disk.

4. WHAT PROBLEM DOES IT SOLVE?
Gives JavaScript safe, cross-platform access to the computer's filesystem.

5. SIMPLE REAL-LIFE ANALOGY
Three ways to order at a restaurant:
- `Sync`: Stand at the counter blocking the line until food is cooked.
- `Callback`: Get a pager and wait for a ring.
- `fs/promises` (`async/await`): Modern clean pager that works cleanly with `try/catch`!

6. BASIC SYNTAX
const fsPromises = require("node:fs/promises");
const text = await fsPromises.readFile("notes.txt", "utf8");
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

async function compareAllThreeStyles() {
  const tmpFile = path.join(os.tmpdir(), `fs-overview-${Date.now()}.txt`);
  await fsp.writeFile(tmpFile, "Hello Node FS!", "utf8");

  // 1. Synchronous (Blocks main thread—use only at startup or small CLIs)
  const syncData = fs.readFileSync(tmpFile, "utf8");
  console.log("1. Sync:", syncData);

  // 2. Callback-based (Non-blocking, older style)
  fs.readFile(tmpFile, "utf8", (err, cbData) => {
    if (err) return console.error(err);
    console.log("2. Callback:", cbData);
  });

  // 3. Promise-based (`fs/promises` — clean modern standard!)
  const promiseData = await fsp.readFile(tmpFile, "utf8");
  console.log("3. fs/promises:", promiseData);

  // Small delay so callback finishes before removing temp file
  setTimeout(() => fs.rmSync(tmpFile, { force: true }), 20);
}

compareAllThreeStyles();

/*
8. LINE-BY-LINE EXPLANATION
- Creates a temporary file in `os.tmpdir()` so the project folder stays clean.
- Reads the same file using `readFileSync`, `readFile` (callback), and `fsp.readFile` (Promise).
- Cleans up the temp file safely afterward.

9. EXPECTED OUTPUT
1. Sync: Hello Node FS!
3. fs/promises: Hello Node FS!
2. Callback: Hello Node FS!

10. HOW NODE.JS EXECUTES THIS
`*Sync` pauses V8 until the OS finishes reading. Both `fs.readFile` and `fs/promises`
offload the disk read to Libuv's thread pool so Node stays non-blocking.

11. COMMON MISTAKES
- Mistake: Using `fs.readFileSync` inside HTTP routes -> blocks all other users!

12. WHEN TO USE IT IN REAL PROJECTS
- Default choice: **`node:fs/promises`** with `async/await` + `try/catch`.
- `*Sync`: Only at initial app boot (before server starts listening) or tiny CLI scripts.

13. IMPORTANT INTERVIEW POINTS
1. `fs` sync vs async: Sync blocks the event loop; async offloads to Libuv without blocking.
2. Why prefer `fs/promises` over callback `fs`? Flat `async/await` code, `try/catch`
   error handling, and easy `Promise.all` parallelism.

14. QUICK REVISION NOTES
- `fs` offers Sync, Callback, and `fs/promises` APIs.
- Always use `fs/promises` in async server code.
- Pass `"utf8"` to get a string instead of a raw `Buffer`.

15. PRACTICE EXERCISES
1. Write a file in `os.tmpdir()` and read it using `fs/promises`.
2. Explain what happens if you omit `"utf8"` in `readFile(path)`.
*/
