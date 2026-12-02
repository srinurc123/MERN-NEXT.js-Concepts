// ============================================================
// 1. CONCEPT NAME: Sequential vs Parallel Asynchronous Execution
// ============================================================

/*
2. WHAT IS IT?
- **Sequential**: Running async tasks one after another (`await a(); await b();`).
  Total time = `time(a) + time(b)`.
- **Parallel (Concurrent)**: Starting independent async tasks together and waiting
  for all (`await Promise.all([a(), b()])`). Total time = `max(time(a), time(b))`.

3. WHY DO WE NEED IT?
Using sequential `await` inside loops or for independent files/APIs doubles or
triples total response time unnecessarily!

4. WHAT PROBLEM DOES IT SOLVE?
Cuts wait time dramatically when reading multiple independent files or calling
multiple independent services.

5. SIMPLE REAL-LIFE ANALOGY
Doing laundry + cooking:
- Sequential: Run 40-min washer -> wait -> THEN start 30-min oven = 70 mins.
- Parallel: Start BOTH at once = 40 mins!

6. BASIC SYNTAX
// Sequential (use ONLY when step 2 needs step 1's result!):
const user = await readUser();
const prefs = await readPrefs(user.prefsPath);

// Parallel (use when tasks are independent!):
const [cfg, users] = await Promise.all([readConfig(), readUsers()]);
*/

// ============================================================
// 7. PRACTICAL EXAMPLES
// ============================================================
const fsp = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");

async function simulatedRead(label, ms) {
  await delay(ms);
  return `${label} (${ms}ms)`;
}

// Example 1 (Simple): Timing Sequential vs Parallel Execution
async function compareTiming() {
  const t1 = Date.now();
  const seqA = await simulatedRead("FileA", 20);
  const seqB = await simulatedRead("FileB", 20);
  console.log(`1. Sequential (~40ms): ${Date.now() - t1}ms ->`, [seqA, seqB]);

  const t2 = Date.now();
  const [parA, parB] = await Promise.all([
    simulatedRead("FileA", 20),
    simulatedRead("FileB", 20),
  ]);
  console.log(`2. Parallel (~20ms): ${Date.now() - t2}ms ->`, [parA, parB]);
}

// Example 2 (Real Node.js Usage): Writing & Reading 3 Files in Parallel
async function parallelFileOps() {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), "node-par-"));
  const files = ["a.txt", "b.txt", "c.txt"].map((name) => path.join(dir, name));

  await Promise.all(files.map((f, idx) => fsp.writeFile(f, `Data #${idx + 1}`, "utf8")));
  const contents = await Promise.all(files.map((f) => fsp.readFile(f, "utf8")));
  console.log("3. Parallel file contents:", contents);

  await fsp.rm(dir, { recursive: true, force: true });
}

compareTiming().then(parallelFileOps);

/*
8. LINE-BY-LINE EXPLANATION
- In sequential mode, the second `simulatedRead` doesn't even start until the first
  finishes (~40ms total).
- In parallel mode, `Promise.all` starts both timers together (~20ms total).
- `files.map(f => fsp.readFile(f, "utf8"))` starts all 3 disk reads concurrently.

9. EXPECTED OUTPUT
1. Sequential (~40ms): ~40ms -> [ 'FileA (20ms)', 'FileB (20ms)' ]
2. Parallel (~20ms): ~20ms -> [ 'FileA (20ms)', 'FileB (20ms)' ]
3. Parallel file contents: [ 'Data #1', 'Data #2', 'Data #3' ]

10. HOW NODE.JS EXECUTES THIS
Libuv hands all 3 file operations to its thread pool at once, and `Promise.all`
resolves as soon as the slowest one finishes.

11. COMMON MISTAKES
- Mistake 1: Using `for (const file of files) { await fsp.readFile(file); }` when
  order of execution doesn't matter (runs 10 files sequentially instead of in parallel!).
- Mistake 2: Launching 10,000 files at once with `Promise.all` (can hit `EMFILE` "too
  many open files"—for thousands of files, process in small batches of 10–50!).

12. WHEN TO USE IT IN REAL PROJECTS
- Sequential `await`: Step B depends on Step A's output (read config -> connect using config).
- Parallel `Promise.all`: Independent files, health checks, loading unrelated resources.

13. IMPORTANT INTERVIEW POINTS
1. When do you use sequential `await` vs `Promise.all`? Dependent steps vs independent tasks.
2. What happens if 1,000+ file opens run via `Promise.all` simultaneously? Risk of `EMFILE`
   (file descriptor limit)—process in bounded chunks/batches.

14. QUICK REVISION NOTES
- Dependent async steps -> sequential `await`.
- Independent async tasks -> `Promise.all(...)` for faster total runtime.
- Avoid `for...of` + `await` for small independent lists; batch very large lists.

15. PRACTICE EXERCISES
1. Write a function that reads `package.json` and `README.md` in parallel and prints both lengths.
2. Benchmark 3 x 25ms delays sequentially vs with `Promise.all`.
*/
